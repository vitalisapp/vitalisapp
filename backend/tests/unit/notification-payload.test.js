// The SSE payload gained optional `id` + `source` (used by the frontend alert
// sound for dedupe and to stay silent on self-logged confirmations). The
// original fields must be unchanged and persistence must be unaffected.
// The service reaches the DB only through NotificationRepo, so that is the seam stubbed here.
const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const repo = require('../../src/repositories/NotificationRepo');
const service = require('../../src/services/notification.service');
const controller = require('../../src/controllers/notification.controller');

const real = { ...repo };
afterEach(() => { Object.assign(repo, real); controller.clients.clear(); });

function listen(userId) {
  const frames = [];
  controller.clients.set(String(userId), new Set([{ write: (s) => frames.push(s), end() {} }]));
  return () => frames.map((f) => JSON.parse(String(f).replace(/^data: /, '').trim()));
}

const insertsId = (id) => { repo.insertBasic = async () => ({ id }); };

describe('createNotification returns the new row id', () => {
  it('with a source', async () => {
    let seen;
    repo.insertBasic = async (row) => { seen = row; return { id: 42 }; };
    assert.deepEqual(await service.createNotification(1, 'hi', 'info', 'social', 'task'), { category: 'SOCIAL', id: 42 });
    assert.equal(seen.source, 'task');
    assert.equal(seen.category, 'SOCIAL');
  });
  it('without a source', async () => {
    let seen;
    repo.insertBasic = async (row) => { seen = row; return { id: 43 }; };
    assert.deepEqual(await service.createNotification(1, 'hi', 'info', 'SYSTEM'), { category: 'SYSTEM', id: 43 });
    assert.equal(seen.source, null);
  });
  it('unknown category / type are normalised', async () => {
    let seen;
    repo.insertBasic = async (row) => { seen = row; return { id: 1 }; };
    await service.createNotification(1, 'hi', 'weird', 'nope');
    assert.equal(seen.category, 'SYSTEM');
    assert.equal(seen.type, 'info');
  });
  it('real errors still propagate', async () => {
    repo.insertBasic = async () => { throw new Error('db down'); };
    await assert.rejects(service.createNotification(1, 'hi', 'info', 'SYSTEM'), /db down/);
  });
});

describe('notifyUser broadcast', () => {
  it('sends id + source alongside the original fields', async () => {
    insertsId(77);
    const read = listen(5);
    assert.equal(await controller.notifyUser(5, { message: 'Workout complete', type: 'success', category: 'TRAINING', source: 'task' }), true);
    assert.deepEqual(read(), [{ id: 77, message: 'Workout complete', type: 'success', category: 'TRAINING', source: 'task' }]);
  });
  it('source is null for ordinary notifications (these may sound)', async () => {
    insertsId(78);
    const read = listen(5);
    await controller.notifyUser(5, { message: 'Maria: hi', category: 'SOCIAL' });
    const [p] = read();
    assert.equal(p.source, null);
    assert.equal(p.id, 78);
    assert.equal(p.type, 'info');
  });
  it('only the recipient receives it', async () => {
    insertsId(79);
    const other = listen(6);
    await controller.notifyUser(5, { message: 'private', category: 'SYSTEM' });
    assert.deepEqual(other(), []);
  });
  it('a DB failure never throws and never broadcasts', async () => {
    repo.insertBasic = async () => { throw new Error('db down'); };
    const read = listen(5);
    assert.equal(await controller.notifyUser(5, { message: 'x' }), false);
    assert.deepEqual(read(), []);
  });
  it('empty messages are ignored', async () => {
    repo.insertBasic = async () => { throw new Error('must not be called'); };
    assert.equal(await controller.notifyUser(5, { message: '   ' }), false);
  });
});

describe('createNotification extras fall back when the push migration is missing', () => {
  it('retries with the basic insert when the extended columns do not exist', async () => {
    repo.insertExtended = async () => null; // what the repo returns on a missing-column error
    repo.insertBasic = async () => ({ id: 91 });
    const out = await service.createNotification(1, 'hi', 'info', 'SYSTEM', null, { title: 'T' });
    assert.deepEqual(out, { category: 'SYSTEM', id: 91 });
  });
});

describe('getNotifications', () => {
  it('returns the unread count with the latest rows (source included)', async () => {
    repo.countUnread = async () => 2;
    repo.listRecent = async (userId, take) => {
      assert.equal(take, 30);
      return [{ id: 1, message: 'a', source: 'task', is_read: false }];
    };
    const out = await service.getNotifications(1);
    assert.equal(out.count, 2);
    assert.equal(out.notifications[0].source, 'task');
  });
  it('real errors still propagate', async () => {
    repo.countUnread = async () => 0;
    repo.listRecent = async () => { throw new Error('db down'); };
    await assert.rejects(service.getNotifications(1), /db down/);
  });
});
