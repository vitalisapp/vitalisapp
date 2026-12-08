// Last-open-chat persistence: per-user key, id validation, resilience to blocked storage.
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readLastChat, saveLastChat, clearLastChat, findContactBySenderName } from "../../src/features/user/Social/lastChat.js";

function installStorage() {
  const m = new Map();
  globalThis.localStorage = {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
  return m;
}

describe("lastChat", () => {
  let store;
  beforeEach(() => { store = installStorage(); });

  it("saves and reads the last chat for a user", () => {
    saveLastChat(1, 5);
    assert.equal(readLastChat(1), 5);
  });
  it("is isolated per user (shared browser)", () => {
    saveLastChat(1, 5);
    saveLastChat(2, 9);
    assert.equal(readLastChat(1), 5);
    assert.equal(readLastChat(2), 9);
    assert.equal(readLastChat(3), null);
  });
  it("clears one user's chat only", () => {
    saveLastChat(1, 5); saveLastChat(2, 9);
    clearLastChat(1);
    assert.equal(readLastChat(1), null);
    assert.equal(readLastChat(2), 9);
  });
  it("rejects invalid ids on write and ignores tampered values on read", () => {
    for (const bad of [0, -1, "abc", null, undefined, 1.5, "5; x", {}]) saveLastChat(1, bad);
    assert.equal(store.size, 0);
    saveLastChat(null, 5);
    assert.equal(store.size, 0);
    store.set("vitalis:messenger:last-chat:1", "<script>");
    assert.equal(readLastChat(1), null);
    assert.equal(readLastChat(null), null);
  });
  it("never throws when storage is blocked", () => {
    globalThis.localStorage = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() { throw new Error("blocked"); } };
    assert.doesNotThrow(() => { saveLastChat(1, 5); readLastChat(1); clearLastChat(1); });
    assert.equal(readLastChat(1), null);
  });
});

describe("findContactBySenderName", () => {
  const contacts = [{ id: 5, name: "User5" }, { id: 7, name: "User7" }, { id: 8, name: "Sam" }, { id: 9, name: "sam" }];
  it("matches one contact by whole name, ignoring case and spacing", () => {
    assert.equal(findContactBySenderName(contacts, " user5 ").id, 5);
  });
  it("never guesses: ambiguous, partial or unknown names return null", () => {
    assert.equal(findContactBySenderName(contacts, "Sam"), null); // two friends with that name
    assert.equal(findContactBySenderName(contacts, "User"), null);
    assert.equal(findContactBySenderName(contacts, "Nobody"), null);
    assert.equal(findContactBySenderName(contacts, ""), null);
    assert.equal(findContactBySenderName(null, "User5"), null);
  });
});
