// Typing indicator relay: identity, authorization, rate limit, cleanup. No DB, no network.
const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { registerTyping, parseUserId, RATE_MAX, RATE_WINDOW_MS } = require('../../src/sockets/typing');

function harness({ me = '1', friends = ['2'], now, io: sharedIo, socketId = 's1', ...opts } = {}) {
  const emitted = sharedIo ? sharedIo.emitted : []; // { room, event, data }
  const io = sharedIo || { to: (room) => ({ emit: (event, data) => emitted.push({ room, event, data }) }), emitted };
  const handlers = {};
  const socket = { id: socketId, data: me ? { userId: me } : {}, on: (e, fn) => { handlers[e] = fn; } };
  let friendChecks = 0;
  const isFriend = async (_a, b) => { friendChecks += 1; return friends.includes(String(b)); };
  registerTyping(io, socket, { isFriend, ...(now ? { now } : {}), ...opts });
  return { io, emitted, handlers, socket, checks: () => friendChecks };
}

describe('typing relay', () => {
  it('relays start/stop to the friend with the SERVER-derived sender id', async () => {
    const h = harness();
    await h.handlers['typing:start']({ to: 2, from: 999, content: 'secret' });
    await h.handlers['typing:stop']({ to: '2' });
    assert.deepEqual(h.emitted, [
      { room: '2', event: 'typing:start', data: { from: '1' } },
      { room: '2', event: 'typing:stop', data: { from: '1' } },
    ]);
  });
  it('never forwards message text or extra payload fields', async () => {
    const h = harness();
    await h.handlers['typing:start']({ to: 2, text: 'hello', content: 'x' });
    assert.deepEqual(Object.keys(h.emitted[0].data), ['from']);
  });
  it('drops events from non-friends (no probing) and invalid targets', async () => {
    const h = harness({ friends: [] });
    for (const to of [2, 'abc', -1, 0, 1, null, undefined, {}, [], '2; DROP', 1e12]) await h.handlers['typing:start']({ to });
    await h.handlers['typing:start'](null);
    await h.handlers['typing:start']();
    assert.equal(h.emitted.length, 0);
  });
  it('ignores events from a socket that is not yet authenticated', async () => {
    const h = harness({ me: null });
    await h.handlers['typing:start']({ to: 2 });
    assert.equal(h.emitted.length, 0);
  });
  it('caches the friendship lookup (no DB hit per refresh)', async () => {
    const h = harness();
    for (let i = 0; i < 5; i++) await h.handlers['typing:start']({ to: 2 });
    assert.equal(h.checks(), 1);
  });
  it('rate limits a flooding socket, then recovers in the next window', async () => {
    let t = 1000;
    const h = harness({ now: () => t });
    for (let i = 0; i < RATE_MAX + 15; i++) await h.handlers['typing:start']({ to: 2 });
    assert.equal(h.emitted.length, RATE_MAX);
    t += RATE_WINDOW_MS + 1;
    await h.handlers['typing:start']({ to: 2 });
    assert.equal(h.emitted.length, RATE_MAX + 1);
  });
  it('a stop never reaches a stranger the socket was not typing to', async () => {
    const h = harness({ friends: [] });
    await h.handlers['typing:stop']({ to: 5 });
    assert.equal(h.emitted.length, 0);
  });
  it('disconnect clears the indicator for everyone this socket was typing to', async () => {
    const h = harness({ friends: ['2', '3'] });
    await h.handlers['typing:start']({ to: 2 });
    await h.handlers['typing:start']({ to: 3 });
    await h.handlers['typing:stop']({ to: 3 });
    h.emitted.length = 0;
    h.handlers.disconnect();
    assert.deepEqual(h.emitted, [{ room: '2', event: 'typing:stop', data: { from: '1' } }]);
  });
  it('a failing friendship lookup is swallowed and treated as not allowed', async () => {
    const io = { to: () => ({ emit: () => assert.fail('must not emit') }) };
    const handlers = {};
    registerTyping(io, { data: { userId: '1' }, on: (e, f) => { handlers[e] = f; } }, { isFriend: async () => { throw new Error('db down'); } });
    await assert.doesNotReject(() => handlers['typing:start']({ to: 2 }));
  });
});

describe('typing relay: several tabs and options', () => {
  it('a second tab that is still typing keeps the indicator alive when the first tab stops', async () => {
    const tab1 = harness();
    const tab2 = harness({ io: tab1.io, socketId: 's2' });
    await tab1.handlers['typing:start']({ to: 2 });
    await tab2.handlers['typing:start']({ to: 2 });
    tab1.emitted.length = 0;
    await tab1.handlers['typing:stop']({ to: 2 });
    assert.deepEqual(tab1.emitted, []); // tab 2 is still typing: no stop for the peer
    await tab2.handlers['typing:stop']({ to: 2 });
    assert.deepEqual(tab1.emitted, [{ room: '2', event: 'typing:stop', data: { from: '1' } }]);
  });
  it('closing the typing tab does not clear it while another tab still types, but the last close does', async () => {
    const tab1 = harness();
    const tab2 = harness({ io: tab1.io, socketId: 's2' });
    await tab1.handlers['typing:start']({ to: 2 });
    await tab2.handlers['typing:start']({ to: 2 });
    tab1.emitted.length = 0;
    tab1.handlers.disconnect();
    assert.deepEqual(tab1.emitted, []);
    tab2.handlers.disconnect();
    assert.equal(tab1.emitted.length, 1);
    assert.equal(tab1.emitted[0].event, 'typing:stop');
  });
  it('different typists to the same person are tracked independently', async () => {
    const a = harness({ me: '1', friends: ['3'] });
    const b = harness({ me: '2', friends: ['3'], io: a.io, socketId: 's2' });
    await a.handlers['typing:start']({ to: 3 });
    await b.handlers['typing:start']({ to: 3 });
    a.emitted.length = 0;
    await a.handlers['typing:stop']({ to: 3 });
    assert.deepEqual(a.emitted, [{ room: '3', event: 'typing:stop', data: { from: '1' } }]);
  });
  it('rate limits are configurable and bad values fall back to defaults', async () => {
    const tight = harness({ rateMax: 3 });
    for (let i = 0; i < 10; i++) await tight.handlers['typing:start']({ to: 2 });
    assert.equal(tight.emitted.length, 3);
    const bad = harness({ rateMax: -5, rateWindowMs: 'x' });
    for (let i = 0; i < RATE_MAX + 5; i++) await bad.handlers['typing:start']({ to: 2 });
    assert.equal(bad.emitted.length, RATE_MAX);
  });
});

describe('parseUserId', () => {
  it('accepts positive integers only', () => {
    assert.equal(parseUserId(7), '7');
    assert.equal(parseUserId('12'), '12');
    for (const bad of ['0', '-1', '1.5', '01', '', ' 1', 1.5, NaN, true, null, {}, 'x'.repeat(30)]) assert.equal(parseUserId(bad), null);
  });
});
