// Repositories (batch 2: notifications + push) against the isolated *_test schema.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { assertTestEnvironment } = require('../jest/helpers/env-guard');
assertTestEnvironment();

const prisma = require('../../src/config/prisma');
const NotificationRepo = require('../../src/repositories/NotificationRepo');
const NotificationPreferenceRepo = require('../../src/repositories/NotificationPreferenceRepo');
const PushSubscriptionRepo = require('../../src/repositories/PushSubscriptionRepo');
const PushDeliveryRepo = require('../../src/repositories/PushDeliveryRepo');
const notifications = require('../../src/services/notification.service');
const prefs = require('../../src/services/notificationPrefs.service');
const push = require('../../src/services/push.service');
const maintenance = require('../../src/jobs/notificationMaintenance');

let userId;
let otherId;
const stamp = Date.now();

before(async () => {
  userId = (await prisma.users.create({ data: { name: 'Repo N', email: `repo-n-${stamp}@example.com`, password: 'x' } })).id;
  otherId = (await prisma.users.create({ data: { name: 'Repo N2', email: `repo-n2-${stamp}@example.com`, password: 'x' } })).id;
});

after(async () => {
  await prisma.users.deleteMany({ where: { id: { in: [userId, otherId].filter(Boolean) } } });
  await prisma.$disconnect();
});

describe('notifications (service + NotificationRepo)', () => {
  it('creates, lists newest first, counts unread and marks read', async () => {
    const a = await notifications.createNotification(userId, 'first', 'info', 'training', 'task');
    const b = await notifications.createNotification(userId, 'second', 'success', 'SOCIAL');
    assert.ok(a.id && b.id && b.id > a.id);
    assert.equal(a.category, 'TRAINING');

    const { count, notifications: rows } = await notifications.getNotifications(userId);
    assert.equal(count, 2);
    assert.deepEqual(rows.map((r) => r.message).sort(), ['first', 'second']);
    assert.equal(rows.find((r) => r.id === a.id).source, 'task');
    assert.equal(rows[0].priority, 'normal');

    assert.equal(await notifications.markRead(a.id, userId), true);
    assert.equal(await notifications.markRead(a.id, otherId), false); // not the owner
    assert.equal(await notifications.unreadCount(userId), 1);
    const read = await prisma.notifications.findUnique({ where: { id: a.id } });
    assert.equal(read.is_read, true);
    assert.ok(read.read_at instanceof Date);

    await notifications.markAllRead(userId);
    assert.equal(await notifications.unreadCount(userId), 0);
    const still = await prisma.notifications.findUnique({ where: { id: a.id } });
    assert.equal(still.read_at.getTime(), read.read_at.getTime()); // COALESCE: keep first read time
  });

  it('paginates by cursor and filters', async () => {
    for (let i = 0; i < 5; i++) await notifications.createNotification(userId, `p${i}`, 'info', 'GOAL');
    const page1 = await notifications.listHistory(userId, { limit: 2, category: 'GOAL' });
    assert.equal(page1.items.length, 2);
    assert.ok(page1.nextCursor);
    const page2 = await notifications.listHistory(userId, { limit: 2, category: 'GOAL', beforeId: page1.nextCursor });
    assert.equal(page2.items.length, 2);
    assert.ok(page2.items.every((r) => r.id < page1.nextCursor));
    const unread = await notifications.listHistory(userId, { unreadOnly: true, category: 'GOAL', limit: 100 });
    assert.equal(unread.items.length, 5);
  });

  it('dedupes on (user, dedupeKey) like INSERT IGNORE did', async () => {
    const first = await notifications.createNotification(userId, 'once', 'info', 'SOCIAL', 'friend', { dedupeKey: `k-${stamp}`, title: 'T', url: '/community', priority: 'high' });
    const second = await notifications.createNotification(userId, 'once', 'info', 'SOCIAL', 'friend', { dedupeKey: `k-${stamp}` });
    assert.ok(first.id);
    assert.equal(second.duplicate, true);
    assert.equal(second.id, null);
    const row = await prisma.notifications.findUnique({ where: { id: first.id } });
    assert.equal(row.title, 'T');
    assert.equal(row.priority, 'high');
    assert.equal(row.url, '/community');
  });
});

describe('notification preferences', () => {
  it('returns defaults, then persists and reads back merged values', async () => {
    assert.deepEqual(await prefs.getPrefs(userId), { ...prefs.DEFAULTS });
    const saved = await prefs.savePrefs(userId, { push_goals: false, quiet_start: 60, quiet_end: 420, timezone: 'Asia/Manila' });
    assert.equal(saved.push_goals, false);
    const again = await prefs.getPrefs(userId);
    assert.deepEqual(again, saved);
    assert.equal(again.quiet_start, 60);
    assert.equal(again.timezone, 'Asia/Manila');
    await prefs.savePrefs(userId, { quiet_start: null, quiet_end: null });
    assert.equal((await prefs.getPrefs(userId)).quiet_start, null);
    assert.ok(await NotificationPreferenceRepo.findByUserId(userId));
  });
});

describe('push subscriptions + deliveries', () => {
  const sub = (n) => ({ endpoint: `https://fcm.googleapis.com/fcm/send/repo-${stamp}-${n}`, keys: { p256dh: 'p', auth: 'a' } });

  it('subscribes, reports presence, re-assigns a device to the new account, removes', async () => {
    const s = sub(1);
    assert.deepEqual(await push.saveSubscription(userId, s, 'UA'), { subscribed: true });
    assert.equal(await push.hasSubscription(userId, s.endpoint), true);
    assert.equal(await push.hasSubscription(otherId, s.endpoint), false);
    assert.equal(await push.countActive(userId), 1);

    await push.saveSubscription(otherId, s, 'UA2'); // same device, new account
    assert.equal(await push.hasSubscription(userId, s.endpoint), false);
    assert.equal(await push.hasSubscription(otherId, s.endpoint), true);

    assert.equal(await push.removeSubscription(userId, s.endpoint), false); // not theirs any more
    assert.equal(await push.removeSubscription(otherId, s.endpoint), true);
    assert.equal(await push.removeSubscription(otherId, s.endpoint), false);
  });

  it('keeps only the most recently seen devices per user', async () => {
    const max = push.MAX_SUBSCRIPTIONS_PER_USER;
    for (let i = 0; i < max + 2; i++) {
      await push.saveSubscription(userId, sub(100 + i), 'UA');
      // distinct last_seen_at so ordering is deterministic
      await prisma.push_subscriptions.updateMany({
        where: { user_id: userId, endpoint: sub(100 + i).endpoint },
        data: { last_seen_at: new Date(Date.now() + i * 1000) },
      });
    }
    const left = await prisma.push_subscriptions.count({ where: { user_id: userId } });
    assert.equal(left, max);
  });

  it('records success / failure / expiry and delivery rows', async () => {
    await prisma.push_subscriptions.deleteMany({ where: { user_id: userId } });
    await push.saveSubscription(userId, sub(200), 'UA');
    const [row] = await PushSubscriptionRepo.listActive(userId);
    const note = await prisma.notifications.create({ data: { user_id: userId, message: 'n', category: 'SYSTEM' } });

    await PushSubscriptionRepo.markFailure(row.id, 3);
    await PushSubscriptionRepo.markFailure(row.id, 3);
    let cur = await prisma.push_subscriptions.findUnique({ where: { id: row.id } });
    assert.equal(cur.failure_count, 2);
    assert.equal(cur.status, 'active');
    await PushSubscriptionRepo.markFailure(row.id, 3);
    cur = await prisma.push_subscriptions.findUnique({ where: { id: row.id } });
    assert.equal(cur.status, 'failed');
    assert.ok(cur.last_failure_at);

    await PushSubscriptionRepo.markSuccess(row.id);
    cur = await prisma.push_subscriptions.findUnique({ where: { id: row.id } });
    assert.equal(cur.failure_count, 0);
    assert.ok(cur.last_success_at);

    await PushDeliveryRepo.record({ notificationId: note.id, subscriptionId: row.id, status: 'sent', attempts: 1, httpStatus: 201 });
    const d = await prisma.push_deliveries.findFirst({ where: { notification_id: note.id } });
    assert.equal(d.status, 'sent');
    assert.equal(d.http_status, 201);

    await PushSubscriptionRepo.deleteById(row.id);
    assert.equal(await prisma.push_subscriptions.count({ where: { id: row.id } }), 0);
  });
});

describe('notificationMaintenance retention', () => {
  it('deletes old read notifications and stale devices, keeps recent ones', async () => {
    const old = new Date(Date.now() - 200 * 24 * 3600 * 1000);
    const oldRead = await prisma.notifications.create({ data: { user_id: otherId, message: 'old read', category: 'SYSTEM', is_read: true, created_at: old } });
    const oldUnread = await prisma.notifications.create({ data: { user_id: otherId, message: 'old unread', category: 'SYSTEM', is_read: false, created_at: old } });
    const fresh = await prisma.notifications.create({ data: { user_id: otherId, message: 'fresh', category: 'SYSTEM', is_read: true } });
    await prisma.push_subscriptions.create({ data: { user_id: otherId, endpoint_hash: `h${stamp}`.padEnd(64, '0'), endpoint: 'https://fcm.googleapis.com/x', p256dh: 'p', auth: 'a', last_seen_at: old } });

    const out = await maintenance.runOnce();
    assert.ok(out.read >= 1);
    assert.equal(await prisma.notifications.count({ where: { id: oldRead.id } }), 0);
    assert.equal(await prisma.notifications.count({ where: { id: oldUnread.id } }), 1); // unread kept until max age
    assert.equal(await prisma.notifications.count({ where: { id: fresh.id } }), 1);
    assert.equal(await prisma.push_subscriptions.count({ where: { user_id: otherId } }), 0);
  });
});
