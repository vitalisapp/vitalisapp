// Real Socket.IO round trip (server + 3 clients over loopback): rooms, no leakage, disconnect cleanup.
// Auth is faked at the handshake; friendship is stubbed; no DB. Skips if socket.io-client is unavailable.
const { describe, it, before, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { Server } = require('socket.io');
const { registerTyping } = require('../../src/sockets/typing');

let ioc = null;
try { ioc = require('socket.io-client'); } catch {
  try { ioc = require(path.join(__dirname, '../../../frontend/node_modules/socket.io-client')); } catch { /* skip below */ }
}

const FRIENDS = new Set(['1:2', '2:1']);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

describe('typing indicator over real sockets', { skip: !ioc && 'socket.io-client not installed' }, () => {
  let server; let io; let url; const clients = [];

  const connect = (uid) => new Promise((resolve) => {
    const c = ioc.io(url, { auth: { uid }, transports: ['websocket'], forceNew: true });
    clients.push(c);
    c.events = [];
    c.on('typing:start', (d) => c.events.push(['start', d]));
    c.on('typing:stop', (d) => c.events.push(['stop', d]));
    c.on('connect', () => setTimeout(() => resolve(c), 30)); // let the server join the room
  });

  before(async () => {
    server = http.createServer();
    io = new Server(server);
    io.on('connection', (socket) => {
      const uid = String(socket.handshake.auth.uid);
      socket.data.userId = uid;
      socket.join(uid);
      registerTyping(io, socket, { isFriend: async (a, b) => FRIENDS.has(`${a}:${b}`) });
    });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    url = `http://127.0.0.1:${server.address().port}`;
  });
  // Fresh tabs per case: a tab left open and typing would (correctly) keep the indicator alive.
  afterEach(async () => { clients.splice(0).forEach((c) => c.close()); await wait(60); });
  after(async () => {
    clients.forEach((c) => c.close());
    await new Promise((r) => io.close(r));
  });

  it('delivers to the friend only, never to the sender, a stranger or any other conversation', async () => {
    const a = await connect('1'); const b = await connect('2'); const c = await connect('3');
    a.emit('typing:start', { to: 2, from: 3, text: 'secret' });
    await wait(120);
    assert.deepEqual(b.events, [['start', { from: '1' }]]); // sender id comes from the session, not the payload
    assert.deepEqual(a.events, []);
    assert.deepEqual(c.events, []);
    a.emit('typing:stop', { to: 2 });
    await wait(80);
    assert.deepEqual(b.events[1], ['stop', { from: '1' }]);
  });

  it('rejects typing to a non-friend and to oneself', async () => {
    const a = await connect('1'); const c = await connect('3');
    a.emit('typing:start', { to: 3 });
    a.emit('typing:start', { to: 1 });
    await wait(120);
    assert.deepEqual(c.events, []);
    assert.deepEqual(a.events, []);
  });

  it('reaches every open tab of the recipient', async () => {
    const a = await connect('1'); const b1 = await connect('2'); const b2 = await connect('2');
    a.emit('typing:start', { to: 2 });
    await wait(120);
    assert.equal(b1.events.length, 1);
    assert.equal(b2.events.length, 1);
  });

  it('clears the indicator when the typist disconnects', async () => {
    const a = await connect('1'); const b = await connect('2');
    a.emit('typing:start', { to: 2 });
    await wait(100);
    a.close();
    await wait(150);
    assert.deepEqual(b.events.map((e) => e[0]), ['start', 'stop']);
  });

  it('keeps the indicator while a second tab of the typist is still typing', async () => {
    const a1 = await connect('1'); const a2 = await connect('1'); const b = await connect('2');
    a1.emit('typing:start', { to: 2 });
    a2.emit('typing:start', { to: 2 });
    await wait(100);
    a1.emit('typing:stop', { to: 2 });
    await wait(100);
    assert.equal(b.events.filter((e) => e[0] === 'stop').length, 0);
    a2.emit('typing:stop', { to: 2 });
    await wait(100);
    assert.equal(b.events.filter((e) => e[0] === 'stop').length, 1);
  });
});
