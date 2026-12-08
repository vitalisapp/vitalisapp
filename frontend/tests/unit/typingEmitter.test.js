// Typing signal lifecycle with a fake clock: throttling, idle stop, empty/whitespace, switch, reset.
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  createTypingEmitter,
  resolveTypingTiming,
  TYPING_IDLE_MS,
  TYPING_HEARTBEAT_MS,
  PEER_EXPIRY_MS,
} from "../../src/features/user/Social/typingEmitter.js";

function setup(timing) {
  let t = 0;
  let nextId = 1;
  const timers = new Map();
  const sent = [];
  const em = createTypingEmitter((e, p) => sent.push(`${e}:${p}`), {
    now: () => t,
    setTimer: (fn, ms) => { const id = nextId++; timers.set(id, { fn, at: t + ms }); return id; },
    clearTimer: (id) => { timers.delete(id); },
    timing,
  });
  const advance = (ms) => {
    const end = t + ms;
    for (;;) {
      const due = [...timers.entries()].filter(([, x]) => x.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      t = due[1].at;
      timers.delete(due[0]);
      due[1].fn();
    }
    t = end;
  };
  return { em, sent, advance, pending: () => timers.size };
}

describe("typing emitter", () => {
  let s;
  beforeEach(() => { s = setup(); });

  it("emits start once on the first keystroke, not per keystroke", () => {
    for (let i = 0; i < 30; i++) { s.em.input(2, true); s.advance(100); }
    assert.deepEqual(s.sent, ["typing:start:2"]);
  });
  it("refreshes while typing continuously, below the receiver expiry", () => {
    for (let i = 0; i < 100; i++) { s.em.input(2, true); s.advance(200); } // 20s of typing
    const starts = s.sent.filter((x) => x.startsWith("typing:start")).length;
    assert.ok(starts >= 4 && starts <= 6, `starts=${starts}`);
    assert.ok(TYPING_HEARTBEAT_MS < PEER_EXPIRY_MS);
    assert.ok(!s.sent.includes("typing:stop:2"));
  });
  it("stops after the idle period", () => {
    s.em.input(2, true);
    s.advance(TYPING_IDLE_MS - 1);
    assert.deepEqual(s.sent, ["typing:start:2"]);
    s.advance(2);
    assert.deepEqual(s.sent, ["typing:start:2", "typing:stop:2"]);
    assert.equal(s.pending(), 0);
  });
  it("stops immediately when the input is cleared or only whitespace (send clears the box)", () => {
    s.em.input(2, true);
    s.em.input(2, false);
    assert.deepEqual(s.sent, ["typing:start:2", "typing:stop:2"]);
    s.em.input(2, false); // already stopped: no duplicate
    assert.equal(s.sent.length, 2);
  });
  it("never starts for whitespace-only input", () => {
    s.em.input(2, false);
    assert.deepEqual(s.sent, []);
  });
  it("switching contact stops the old one before starting the new one", () => {
    s.em.input(2, true);
    s.em.input(3, true);
    assert.deepEqual(s.sent, ["typing:start:2", "typing:stop:2", "typing:start:3"]);
  });
  it("explicit stop (unmount / conversation switch) is idempotent and clears timers", () => {
    s.em.input(2, true);
    s.em.stop(); s.em.stop();
    assert.deepEqual(s.sent, ["typing:start:2", "typing:stop:2"]);
    assert.equal(s.pending(), 0);
  });
  it("starts again after a pause (new typing burst)", () => {
    s.em.input(2, true);
    s.advance(TYPING_IDLE_MS + 10);
    s.em.input(2, true);
    assert.deepEqual(s.sent, ["typing:start:2", "typing:stop:2", "typing:start:2"]);
  });
  it("reset (socket dropped) forgets state without sending, and typing resumes cleanly", () => {
    s.em.input(2, true);
    s.em.reset();
    assert.equal(s.pending(), 0);
    s.em.input(2, true);
    assert.deepEqual(s.sent, ["typing:start:2", "typing:start:2"]);
  });
  it("ignores a missing contact", () => {
    s.em.input(null, true);
    assert.deepEqual(s.sent, []);
  });
});

describe("configurable timing", () => {
  it("honours custom idle and heartbeat values", () => {
    const s = setup({ idleMs: 1000, heartbeatMs: 1500 });
    s.em.input(2, true);
    s.advance(999);
    assert.deepEqual(s.sent, ["typing:start:2"]);
    s.advance(2);
    assert.deepEqual(s.sent, ["typing:start:2", "typing:stop:2"]);
    s.em.input(2, true); // new burst
    s.advance(900); s.em.input(2, true); // 900ms < heartbeat: no refresh
    s.advance(700); s.em.input(2, true); // 1600ms since start >= 1500: refresh
    assert.equal(s.sent.filter((x) => x.startsWith("typing:start")).length, 3);
  });
  it("falls back to defaults for invalid values", () => {
    for (const bad of [{}, undefined, { idleMs: -1, heartbeatMs: "x", peerExpiryMs: NaN }, { idleMs: 0 }]) {
      const t = resolveTypingTiming(bad);
      assert.equal(t.idleMs, TYPING_IDLE_MS);
      assert.equal(t.heartbeatMs, TYPING_HEARTBEAT_MS);
      assert.equal(t.peerExpiryMs, PEER_EXPIRY_MS);
    }
  });
  it("keeps the receiver expiry above the heartbeat so the indicator cannot flicker", () => {
    const t = resolveTypingTiming({ heartbeatMs: 10000, peerExpiryMs: 2000 });
    assert.ok(t.peerExpiryMs > t.heartbeatMs);
  });
});
