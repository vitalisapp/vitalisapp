// POST /api/messages: only friends (or yourself) may be messaged. Service layer is stubbed; no DB.
const { describe, it, beforeEach, afterEach, after } = require('node:test');
const assert = require('node:assert/strict');

const service = require('../../src/services/messenger.service');
const notificationController = require('../../src/controllers/notification.controller');
const controller = require('../../src/controllers/messenger.controller');

// Loading the controller opens the (lazy) DB pool; close it so the runner can exit.
after(async () => { try { await require('../../src/config/db').end(); } catch { /* never connected */ } });

const original = {};
let created;
let notified;
let status;

beforeEach(() => {
  created = [];
  notified = [];
  status = 'friends';
  for (const k of ['getFriendStatus', 'createMessage', 'getDisplayName']) original[k] = service[k];
  original.notifyUser = notificationController.notifyUser;
  service.getFriendStatus = async () => status;
  service.createMessage = async (s, r, c) => { created.push([s, r, c]); return { id: 9, sender_id: s, receiver_id: r, content: c }; };
  service.getDisplayName = async () => 'Sender';
  notificationController.notifyUser = async (...a) => { notified.push(a); return true; };
});
afterEach(() => {
  for (const k of ['getFriendStatus', 'createMessage', 'getDisplayName']) service[k] = original[k];
  notificationController.notifyUser = original.notifyUser;
});

function run(body, userId = 1) {
  return new Promise((resolve, reject) => {
    const res = {
      statusCode: 200,
      status(c) { this.statusCode = c; return this; },
      json(b) { resolve({ status: this.statusCode, body: b }); return this; },
    };
    controller.postmessages({ body, user: { id: userId } }, res, reject);
  });
}

describe('POST /api/messages friendship rule', () => {
  it('lets a friend send a message', async () => {
    const r = await run({ sender_id: 1, receiver_id: 2, content: 'hi' });
    assert.equal(r.status, 201);
    assert.equal(created.length, 1);
  });
  it('rejects a non-friend with 403 and stores/notifies nothing', async () => {
    for (status of ['none', 'pending_out', 'pending_in']) {
      created.length = 0; notified.length = 0;
      const r = await run({ sender_id: 1, receiver_id: 2, content: 'spam' });
      assert.equal(r.status, 403, status);
      assert.equal(created.length, 0);
      assert.equal(notified.length, 0);
    }
  });
  it('does not reveal whether a user id exists (same 403 for unknown ids)', async () => {
    status = 'none';
    const r = await run({ sender_id: 1, receiver_id: 999999, content: 'x' });
    assert.equal(r.status, 403);
  });
  it('still blocks impersonation before any friendship lookup', async () => {
    const r = await run({ sender_id: 5, receiver_id: 2, content: 'x' }, 1);
    assert.equal(r.status, 403);
    assert.equal(created.length, 0);
  });
  it('allows notes to yourself without a friendship', async () => {
    status = 'none';
    const r = await run({ sender_id: 1, receiver_id: 1, content: 'note' });
    assert.equal(r.status, 201);
  });
});
