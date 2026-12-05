// The SSE payload gained optional `id` + `source` (used by the frontend alert
// sound for dedupe and to stay silent on self-logged confirmations). The
// original fields must be unchanged and persistence must be unaffected.
const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const db = require('../../src/config/db');
const service = require('../../src/services/notification.service');
const controller = require('../../src/controllers/notification.controller');

const realExecute = db.execute;
afterEach(() => { db.execute = realExecute; controller.clients.clear(); });

function listen(userId) {
  const frames = [];
  controller.clients.set(String(userId), new Set([{ write: (s) => frames.push(s), end() {} }]));
  return () => frames.map((f) => JSON.parse(String(f).replace(/^data: /, '').trim()));
}

describe('createNotification returns the new row id', () => {
  it('with a source', async () => {
    db.execute = async () => [{ insertId: 42, affectedRows: 1 }];
    assert.deepEqual(await service.createNotification(1, 'hi', 'info', 'social', 'task'), { category: 'SOCIAL', id: 42 });
  });
  it('without a source', async () => {
    db.execute = async () => [{ insertId: 43 }];
    assert.deepEqual(await service.createNotification(1, 'hi', 'info', 'SYSTEM'), { category: 'SYSTEM', id: 43 });
  });
  it('falls back through old schemas (no source / no category column) and still returns an id', async () => {
    let call = 0;
    db.execute = async () => {
      call += 1;
      if (call === 1) { const e = new Error('no source'); e.code = 'ER_BAD_FIELD_ERROR'; throw e; }
      if (call === 2) { const e = new Error('no category'); e.code = 'ER_BAD_FIELD_ERROR'; throw e; }
      return [{ insertId: 44 }];
    };
    assert.deepEqual(await service.createNotification(1, 'hi', 'info', 'SYSTEM', 'x'), { category: 'SYSTEM', id: 44 });
  });
  it('id is null when the driver reports none', async () => {
    db.execute = async () => [{}];
    assert.equal((await service.createNotification(1, 'hi', 'info', 'SYSTEM')).id, null);
  });
  it('real errors still propagate', async () => {
    db.execute = async () => { throw new Error('db down'); };
    await assert.rejects(service.createNotification(1, 'hi', 'info', 'SYSTEM'), /db down/);
  });
});

describe('notifyUser broadcast', () => {
  it('sends id + source alongside the original fields', async () => {
    db.execute = async () => [{ insertId: 77 }];
    const read = listen(5);
    assert.equal(await controller.notifyUser(5, { message: 'Workout complete', type: 'success', category: 'TRAINING', source: 'task' }), true);
    assert.deepEqual(read(), [{ id: 77, message: 'Workout complete', type: 'success', category: 'TRAINING', source: 'task' }]);
  });
  it('source is null for ordinary notifications (these may sound)', async () => {
    db.execute = async () => [{ insertId: 78 }];
    const read = listen(5);
    await controller.notifyUser(5, { message: 'Maria: hi', category: 'SOCIAL' });
    const [p] = read();
    assert.equal(p.source, null);
    assert.equal(p.id, 78);
    assert.equal(p.type, 'info');
  });
  it('only the recipient receives it', async () => {
    db.execute = async () => [{ insertId: 79 }];
    const other = listen(6);
    await controller.notifyUser(5, { message: 'private', category: 'SYSTEM' });
    assert.deepEqual(other(), []);
  });
  it('a DB failure never throws and never broadcasts', async () => {
    db.execute = async () => { throw new Error('db down'); };
    const read = listen(5);
    assert.equal(await controller.notifyUser(5, { message: 'x' }), false);
    assert.deepEqual(read(), []);
  });
  it('empty messages are ignored', async () => {
    db.execute = async () => { throw new Error('must not be called'); };
    assert.equal(await controller.notifyUser(5, { message: '   ' }), false);
  });
});

describe('getNotifications exposes source (additive) with an old-schema fallback', () => {
  it('selects source when the column exists', async () => {
    const sqls = [];
    db.execute = async (sql) => {
      sqls.push(sql);
      if (/COUNT/.test(sql)) return [[{ count: 2 }]];
      return [[{ id: 1, message: 'a', source: 'task', is_read: 0 }]];
    };
    const out = await service.getNotifications(1);
    assert.equal(out.count, 2);
    assert.match(sqls[1], /source/);
    assert.equal(out.notifications[0].source, 'task');
  });
  it('falls back to the old column list on pre-052 databases', async () => {
    let n = 0;
    db.execute = async (sql) => {
      if (/COUNT/.test(sql)) return [[{ count: 1 }]];
      n += 1;
      // Two tiers of newer columns can be missing: push fields (title/url/…) and `source`.
      if (n <= 2) { const e = new Error('Unknown column'); e.code = 'ER_BAD_FIELD_ERROR'; throw e; }
      assert.doesNotMatch(sql, /source/);
      return [[{ id: 1, message: 'a', is_read: 0 }]];
    };
    const out = await service.getNotifications(1);
    assert.equal(out.notifications.length, 1);
  });
  it('real errors still propagate', async () => {
    db.execute = async (sql) => { if (/COUNT/.test(sql)) return [[{ count: 0 }]]; throw new Error('db down'); };
    await assert.rejects(service.getNotifications(1), /db down/);
  });
});
