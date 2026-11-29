// Notification sound rules: when it plays, and — just as important — when it must not.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createNotificationSound, ineligibleReason, notificationKey, DEFAULT_VOLUME } from '../../src/lib/notificationSound.js';

const tick = () => new Promise((r) => setTimeout(r, 0));

/** Fake <audio> that counts plays and can be told to reject. */
function fakeAudio({ rejectPlay = false } = {}) {
  const a = {
    plays: 0, muted: false, volume: 1, currentTime: 0, preload: '', url: '',
    pause() {},
    async play() { if (a.rejectPlay) { const e = new Error('blocked'); e.name = 'NotAllowedError'; throw e; } a.plays += 1; },
    rejectPlay,
  };
  return a;
}
function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
/** Two "tabs" sharing one in-memory bus, like BroadcastChannel. */
function bus() {
  const members = new Set();
  return () => {
    const ch = { onmessage: null, postMessage(data) { for (const m of members) if (m !== ch) m.onmessage?.({ data }); }, close() { members.delete(ch); } };
    members.add(ch);
    return ch;
  };
}

function make(over = {}) {
  const audio = over.audio ?? fakeAudio();
  let t = over.start ?? 1_000_000;
  const advance = (ms) => { t += ms; };
  const snd = createNotificationSound({
    createAudio: (url) => { audio.url = url; return audio; },
    storage: fakeStorage(),
    createChannel: over.createChannel ?? (() => null),
    now: () => t,
    sleep: over.sleep ?? (async () => {}),
    jitterMs: () => 0,
    hasUserActivation: over.hasUserActivation ?? (() => true),
    ...over.deps,
  });
  return { snd, audio, advance };
}
const n = (extra = {}) => ({ id: 1, message: 'Maria: hi', type: 'info', category: 'SOCIAL', source: null, ...extra });

describe('eligibility', () => {
  it('plays for a genuine live notification at 40% volume', async () => {
    const { snd, audio } = make();
    assert.equal(await snd.play(n(), 7), 'played');
    assert.equal(audio.plays, 1);
    assert.equal(audio.volume, DEFAULT_VOLUME);
    assert.equal(DEFAULT_VOLUME, 0.4);
  });

  it('is silent for self-logged confirmations (source task / client)', async () => {
    const { snd, audio } = make();
    assert.equal(await snd.play(n({ id: 2, source: 'task' }), 7), 'self');
    assert.equal(await snd.play(n({ id: 3, source: 'client' }), 7), 'self');
    assert.equal(audio.plays, 0);
  });

  it('plays for reminder / auth / social sources', async () => {
    const { snd, advance } = make();
    assert.equal(await snd.play(n({ id: 10, source: 'reminder' }), 7), 'played');
    advance(2000);
    assert.equal(await snd.play(n({ id: 11, source: 'auth' }), 7), 'played');
  });

  it('ignores malformed payloads and missing user', async () => {
    const { snd, audio } = make();
    assert.equal(await snd.play(null, 7), 'invalid');
    assert.equal(await snd.play({ id: 1, message: '   ' }, 7), 'invalid');
    assert.equal(await snd.play(n(), null), 'no-user');
    assert.equal(audio.plays, 0);
    assert.equal(ineligibleReason(n()), null);
  });
});

describe('duplicates, bursts and queue', () => {
  it('same notification id never plays twice', async () => {
    const { snd, audio, advance } = make();
    assert.equal(await snd.play(n({ id: 5 }), 7), 'played');
    advance(60_000);
    assert.equal(await snd.play(n({ id: 5 }), 7), 'duplicate');
    assert.equal(audio.plays, 1);
  });

  it('without an id, identical text inside the window is a duplicate, later is allowed', async () => {
    const { snd, advance } = make();
    const noId = { message: 'Reminder: log lunch', type: 'info', category: 'NUTRITION' };
    assert.equal(await snd.play(noId, 7), 'played');
    advance(2000);
    assert.equal(await snd.play(noId, 7), 'duplicate');
    advance(5000);
    assert.equal(await snd.play(noId, 7), 'played');
  });

  it('3 notifications arriving together give 3 sounds, one per notification', async () => {
    const { snd, audio } = make();
    const results = await Promise.all([1, 2, 3].map((i) => snd.play(n({ id: 20 + i }), 7)));
    assert.deepEqual(results, ['played', 'played', 'played']);
    assert.equal(audio.plays, 3);
  });

  it('sounds never overlap: the next starts only after the previous one finished', async () => {
    const gates = [];
    const sleep = () => new Promise((resolve) => gates.push(resolve));
    const { snd, audio } = make({ sleep });
    const done = [snd.play(n({ id: 31 }), 7), snd.play(n({ id: 32 }), 7), snd.play(n({ id: 33 }), 7)];
    await tick();
    assert.equal(audio.plays, 1, 'only the first is playing');
    gates.shift()();
    await tick();
    assert.equal(audio.plays, 2);
    gates.shift()();
    await tick();
    assert.equal(audio.plays, 3);
    gates.shift()();
    assert.deepEqual(await Promise.all(done), ['played', 'played', 'played']);
  });

  it('a flood is capped so it cannot beep for minutes', async () => {
    const { snd, audio } = make();
    const results = await Promise.all(Array.from({ length: 12 }, (_, i) => snd.play(n({ id: 100 + i }), 7)));
    assert.equal(results.filter((r) => r === 'played').length, 6, '1 playing + 5 waiting');
    assert.equal(results.filter((r) => r === 'queue-full').length, 6);
    assert.equal(audio.plays, 6);
  });

  it('if playback is blocked the waiting sounds are dropped, not retried', async () => {
    const audio = fakeAudio({ rejectPlay: true });
    const { snd } = make({ audio });
    const results = await Promise.all([1, 2, 3].map((i) => snd.play(n({ id: 40 + i }), 7)));
    assert.deepEqual(results, ['blocked', 'dropped', 'dropped']);
    assert.equal(audio.plays, 0);
  });

  it('a later notification plays again after the queue emptied', async () => {
    const { snd, audio } = make();
    await snd.play(n({ id: 50 }), 7);
    await snd.play(n({ id: 51 }), 7);
    assert.equal(audio.plays, 2);
  });

  it('dedupe memory stays bounded', async () => {
    const { snd, advance } = make();
    for (let i = 0; i < 500; i += 1) { advance(2000); await snd.play(n({ id: 1000 + i }), 7); }
    // 500 distinct ids processed without error; very old ids may be forgotten (bounded), recent never replay
    advance(2000);
    assert.equal(await snd.play(n({ id: 1499 }), 7), 'duplicate');
  });

  it('keys are scoped to the user', () => {
    assert.notEqual(notificationKey(1, n()), notificationKey(2, n()));
  });
});

describe('multiple tabs', () => {
  it('only one of two tabs sounds for the same notification', async () => {
    const make1 = bus();
    const a = make({ createChannel: make1 });
    const b = make({ createChannel: make1 });
    a.snd.arm(); b.snd.arm(); // both tabs joined at session start (what the provider does)
    assert.equal(await a.snd.play(n({ id: 40 }), 7), 'played');
    assert.equal(await b.snd.play(n({ id: 40 }), 7), 'other-tab');
    assert.equal(a.audio.plays + b.audio.plays, 1);
  });

  it('different notifications in different tabs still both get through', async () => {
    const make1 = bus();
    const a = make({ createChannel: make1 });
    const b = make({ createChannel: make1 });
    a.snd.arm(); b.snd.arm();
    assert.equal(await a.snd.play(n({ id: 41 }), 7), 'played');
    assert.equal(await b.snd.play(n({ id: 42 }), 7), 'played');
  });
});

describe('mute and user isolation', () => {
  it('muted users hear nothing; setting is per user', async () => {
    const { snd, audio, advance } = make();
    snd.setMuted(7, true);
    assert.equal(snd.isMuted(7), true);
    assert.equal(snd.isMuted(8), false);
    assert.equal(await snd.play(n({ id: 50 }), 7), 'muted');
    assert.equal(audio.plays, 0);
    advance(2000);
    assert.equal(await snd.play(n({ id: 51 }), 8), 'played', 'another account on the same browser is unaffected');
    snd.setMuted(7, false);
    advance(2000);
    assert.equal(await snd.play(n({ id: 52 }), 7), 'played');
  });

  it('reset (logout / account switch) clears dedupe but keeps the mute setting', async () => {
    const { snd, advance } = make();
    snd.setMuted(9, true);
    await snd.play(n({ id: 60 }), 7);
    snd.reset();
    advance(2000);
    assert.equal(await snd.play(n({ id: 60 }), 7), 'played', 'dedupe was cleared');
    assert.equal(snd.isMuted(9), true, 'mute survives');
  });
});

describe('autoplay restrictions and failure handling', () => {
  it('before any user gesture it is dropped and never replayed later', async () => {
    let active = false;
    const { snd, audio, advance } = make({ hasUserActivation: () => active });
    assert.equal(await snd.play(n({ id: 70 }), 7), 'locked');
    active = true;
    advance(5000);
    assert.equal(audio.plays, 0, 'nothing queued up');
    assert.equal(await snd.play(n({ id: 70 }), 7), 'duplicate', 'the dropped one is not replayed');
    assert.equal(await snd.play(n({ id: 71 }), 7), 'played');
  });

  it('a rejected play() resolves quietly and does not retry', async () => {
    const audio = fakeAudio({ rejectPlay: true });
    const { snd } = make({ audio });
    assert.equal(await snd.play(n({ id: 80 }), 7), 'blocked');
    assert.equal(audio.plays, 0);
  });

  it('missing Audio support / constructor errors never throw', async () => {
    const snd = createNotificationSound({
      createAudio: () => { throw new Error('no audio'); },
      storage: fakeStorage(), createChannel: () => null, now: () => 1, jitterMs: () => 0, hasUserActivation: () => true,
    });
    assert.equal(await snd.play(n(), 7), 'unsupported');
    const none = createNotificationSound({ createAudio: () => null, storage: fakeStorage(), createChannel: () => null, hasUserActivation: () => true });
    assert.equal(await none.play(n(), 7), 'unsupported');
  });

  it('a broken storage never throws', async () => {
    const bad = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() { throw new Error('denied'); } };
    const { snd } = make({ deps: { storage: bad } });
    assert.doesNotThrow(() => snd.setMuted(7, true));
    assert.equal(await snd.play(n(), 7), 'played');
  });

  it('unlock() plays silently once, rewinds, and restores sound', async () => {
    const { snd, audio } = make();
    assert.equal(await snd.unlock(), true);
    assert.equal(audio.plays, 1);
    assert.equal(audio.muted, false);
    assert.equal(audio.currentTime, 0);
  });

  it('after an unlock, plays even when the activation API is unavailable', async () => {
    const { snd } = make({ hasUserActivation: () => false });
    assert.equal(await snd.play(n({ id: 90 }), 7), 'locked');
    await snd.unlock();
    assert.equal(await snd.play(n({ id: 91 }), 7), 'played');
  });

  it('dispose cleans up without throwing', () => {
    const { snd } = make();
    assert.doesNotThrow(() => snd.dispose());
    assert.doesNotThrow(() => snd.dispose());
  });

  it('uses the verified asset path', () => {
    const { audio, snd } = make();
    return snd.play(n(), 7).then(() => assert.match(audio.url, /sounds\/notification\.wav$/));
  });
});

describe('unread notifications already waiting (announced once per device)', () => {
  const row = (id, extra = {}) => ({ id, message: `m${id}`, type: 'info', category: 'SOCIAL', source: null, is_read: 0, ...extra });

  it('3 unread give 3 sounds', async () => {
    const { snd, audio } = make();
    assert.equal(await snd.announceUnread([row(1), row(2), row(3)], 7), 'played');
    assert.equal(audio.plays, 3);
  });

  it('only unread ones; read ones and self-logged confirmations stay silent', async () => {
    const { snd, audio } = make();
    await snd.announceUnread([row(1), row(2, { is_read: 1 }), row(3, { source: 'task' }), row(4)], 7);
    assert.equal(audio.plays, 2);
  });

  it('refresh, next login and refetch never repeat them (remembered per device)', async () => {
    const { snd, audio } = make();
    const rows = [row(1), row(2), row(3)];
    await snd.announceUnread(rows, 7);
    await snd.announceUnread(rows, 7);
    snd.reset();
    assert.equal(await snd.announceUnread(rows, 7), 'none');
    assert.equal(audio.plays, 3);
  });

  it('a new unread later is announced; the old ones are not', async () => {
    const { snd, audio } = make();
    await snd.announceUnread([row(1), row(2)], 7);
    await snd.announceUnread([row(1), row(2), row(3)], 7);
    assert.equal(audio.plays, 3);
  });

  it('a live notification is not announced again by the refetch that follows it', async () => {
    const { snd, audio } = make();
    assert.equal(await snd.play(n({ id: 9 }), 7), 'played');
    assert.equal(await snd.announceUnread([row(9)], 7), 'none');
    assert.equal(audio.plays, 1);
  });

  it('capped at 5 queued sounds but all are remembered (the rest never replay later)', async () => {
    const { snd, audio } = make();
    const rows = Array.from({ length: 9 }, (_, i) => row(i + 1));
    await snd.announceUnread(rows, 7);
    assert.ok(audio.plays <= 6);
    assert.equal(await snd.announceUnread(rows, 7), 'none');
  });

  it('while sound is locked (no tap yet) they are kept, then announced once allowed', async () => {
    let active = false;
    const { snd, audio } = make({ hasUserActivation: () => active });
    const rows = [row(1), row(2)];
    assert.equal(await snd.announceUnread(rows, 7), 'locked');
    assert.equal(audio.plays, 0);
    active = true;
    assert.equal(await snd.announceUnread(rows, 7), 'played');
    assert.equal(audio.plays, 2);
  });

  it('muted users are never surprised after un-muting', async () => {
    const { snd, audio } = make();
    snd.setMuted(7, true);
    assert.equal(await snd.announceUnread([row(1)], 7), 'muted');
    snd.setMuted(7, false);
    assert.equal(await snd.announceUnread([row(1)], 7), 'none');
    assert.equal(audio.plays, 0);
  });

  it('a new meal notification (source meal) sounds live and when announced as unread', async () => {
    const { snd, audio } = make();
    assert.equal(await snd.play({ id: 90, message: 'Adobo logged', type: 'success', category: 'NUTRITION', source: 'meal' }, 7), 'played');
    await snd.announceUnread([row(91, { category: 'NUTRITION', source: 'meal' })], 7);
    assert.equal(audio.plays, 2);
  });

  it('legacy self-logged meal rows (NUTRITION, no source) stay silent; reminders (with source) still sound', async () => {
    const { snd, audio } = make();
    await snd.announceUnread([row(1, { category: 'NUTRITION', source: null }), row(2, { category: 'NUTRITION', source: 'reminder' })], 7);
    assert.equal(audio.plays, 1);
  });

  it('is per user on the same browser', async () => {
    const { snd, audio } = make();
    await snd.announceUnread([row(1)], 7);
    await snd.announceUnread([row(1)], 8);
    assert.equal(audio.plays, 2);
  });

  it('bad input never throws', async () => {
    const { snd } = make();
    assert.equal(await snd.announceUnread(null, 7), 'no-user');
    assert.equal(await snd.announceUnread([row(1)], null), 'no-user');
    assert.equal(await snd.announceUnread([null, {}], 7), 'none');
  });
});
