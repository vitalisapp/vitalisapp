// Repositories (batch 1) against the isolated *_test schema.
// Run through scripts/run-tests.js so DB_NAME is forced to a *_test database.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { assertTestEnvironment } = require('../jest/helpers/env-guard');
assertTestEnvironment();

const prisma = require('../../src/config/prisma');
const UserSettingRepo = require('../../src/repositories/UserSettingRepo');
const DailyStatRepo = require('../../src/repositories/DailyStatRepo');
const UserSessionRepo = require('../../src/repositories/UserSessionRepo');
const WorkoutLogRepo = require('../../src/repositories/WorkoutLogRepo');
const EmailDeliveryEventRepo = require('../../src/repositories/EmailDeliveryEventRepo');
const settingsService = require('../../src/services/settings.service');
const securityService = require('../../src/services/security.service');

let userId;
const msgId = `repo-test-${Date.now()}@example.com`;

before(async () => {
  const u = await prisma.users.create({
    data: { name: 'Repo Test', email: `repo-test-${Date.now()}@example.com`, password: 'x' },
  });
  userId = u.id;
});

after(async () => {
  if (userId) await prisma.users.delete({ where: { id: userId } }); // cascades to child rows
  await prisma.email_delivery_events.deleteMany({ where: { message_id: msgId } });
  await prisma.$disconnect();
});

describe('UserSettingRepo / settings.service', () => {
  it('returns [] before any row exists, then upserts and merges partial updates', async () => {
    assert.deepEqual(await settingsService.getSettings(userId), []);
    const first = await settingsService.upsertSettings(userId, { theme: 'dark' });
    assert.deepEqual(first, { units: 'metric', step_goal: 8000, theme: 'dark' });
    const second = await settingsService.upsertSettings(userId, { step_goal: '12000' });
    assert.deepEqual(second, { units: 'metric', step_goal: 12000, theme: 'dark' });
    assert.deepEqual(await UserSettingRepo.findByUserId(userId), second);
  });
});

describe('DailyStatRepo', () => {
  it('accumulates counters for the same day instead of overwriting', async () => {
    await DailyStatRepo.addToDay(userId, '2026-01-02', { calories: 100, steps: 1000, minutes: 10 });
    await DailyStatRepo.addToDay(userId, '2026-01-02', { calories: 50, steps: 500, minutes: 5 });
    const row = await prisma.daily_stats.findFirst({ where: { user_id: userId } });
    assert.equal(row.calories_burned, 150);
    assert.equal(row.steps, 1500);
    assert.equal(row.workout_duration_mins, 15);
    assert.equal(row.stat_date.toISOString().slice(0, 10), '2026-01-02');
  });

  it('falls back to the DB server day when no client date is given', async () => {
    await DailyStatRepo.addToDay(userId, null, { calories: 7, steps: 7, minutes: 7 });
    const today = await DailyStatRepo.findForToday(userId);
    assert.deepEqual(today, { calories_burned: 7, steps: 7, workout_duration_mins: 7 });
  });
});

describe('UserSessionRepo / security.service', () => {
  it('lists sessions newest first with is_current, and only deletes own sessions', async () => {
    const dev = '11111111-1111-1111-1111-111111111111';
    const other = '22222222-2222-2222-2222-222222222222';
    const a = await prisma.user_sessions.create({ data: { user_id: userId, device: 'Desktop', device_id: dev, location: 'Manila' } });
    await prisma.user_sessions.create({ data: { user_id: userId, device: 'Phone', device_id: other } });
    await prisma.user_sessions.create({ data: { user_id: userId, device: 'NoId' } }); // excluded: no device_id

    const list = await securityService.getSessions(userId, dev);
    assert.equal(list.length, 2);
    const mine = list.find((s) => s.id === a.id);
    assert.equal(mine.is_current, 1);
    assert.equal(mine.city, 'Manila');
    assert.equal(mine.country, '');
    assert.equal(list.find((s) => s.id !== a.id).is_current, 0);

    assert.equal(await UserSessionRepo.deleteOwned(a.id, userId + 999999), false);
    assert.equal(await UserSessionRepo.deleteOwned(a.id, userId), true);
  });
});

describe('WorkoutLogRepo', () => {
  it('returns newest-first, capped by limit', async () => {
    for (let i = 1; i <= 3; i++) {
      await prisma.workout_logs.create({ data: { user_id: userId, workout_type: `w${i}`, start_time: new Date(Date.UTC(2026, 0, i)) } });
    }
    const rows = await WorkoutLogRepo.listRecentForUser(userId, 2);
    assert.deepEqual(rows.map((r) => r.workout_type), ['w3', 'w2']);
  });
});

describe('EmailDeliveryEventRepo', () => {
  it('never regresses delivered/failed, and delivery supersedes failure', async () => {
    assert.equal(await EmailDeliveryEventRepo.findStatus(msgId), null);
    await EmailDeliveryEventRepo.recordStatus(msgId, 'waiting');
    await EmailDeliveryEventRepo.recordStatus(msgId, 'delayed');
    assert.equal(await EmailDeliveryEventRepo.findStatus(msgId), 'delayed');
    await EmailDeliveryEventRepo.recordStatus(msgId, 'failed');
    await EmailDeliveryEventRepo.recordStatus(msgId, 'waiting'); // late event
    assert.equal(await EmailDeliveryEventRepo.findStatus(msgId), 'failed');
    await EmailDeliveryEventRepo.recordStatus(msgId, 'delivered');
    await EmailDeliveryEventRepo.recordStatus(msgId, 'failed');
    assert.equal(await EmailDeliveryEventRepo.findStatus(msgId), 'delivered');
  });
});
