// Repositories (batch 3: reminders + activity facts) against the isolated *_test schema.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { assertTestEnvironment } = require('../jest/helpers/env-guard');
assertTestEnvironment();

const prisma = require('../../src/config/prisma');
const reminders = require('../../src/services/reminder.service');
const ReminderLogRepo = require('../../src/repositories/ReminderLogRepo');
const FoodLogRepo = require('../../src/repositories/FoodLogRepo');
const WorkoutLogRepo = require('../../src/repositories/WorkoutLogRepo');
const BmiRecordRepo = require('../../src/repositories/BmiRecordRepo');
const UserRepo = require('../../src/repositories/UserRepo');
const { dbToday } = require('../../src/repositories/_helpers');

let userId;
let today;
const stamp = Date.now();

const at = (day, time = '12:00:00') => new Date(`${day}T${time}.000Z`);
const shift = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

before(async () => {
  today = await dbToday();
  const u = await prisma.users.create({
    data: { name: 'Remind Tester', email: `repo-r-${stamp}@example.com`, password: 'x', onboarding_completed: true, is_verified: true },
  });
  userId = u.id;
  await prisma.fitness_goals.create({ data: { user_id: userId, goal_type: 'LOSE_WEIGHT', status: 'active' } });
  await prisma.fitness_goals.create({ data: { user_id: userId, goal_type: 'OLD', status: 'archived' } });
});

after(async () => {
  if (userId) await prisma.users.delete({ where: { id: userId } });
  await prisma.$disconnect();
  // Services not migrated to repositories yet (coachPlan) still use the mysql2 pool.
  await require('../../src/config/db').end().catch(() => {});
});

describe('reminder prefs', () => {
  it('defaults, then saves and reads back, rejects non-boolean', async () => {
    const def = await reminders.getPrefs(userId);
    assert.ok(Object.values(def).every((v) => typeof v === 'boolean'));
    const next = await reminders.savePrefs(userId, { motivation: false, email_weekly: false });
    assert.equal(next.motivation, false);
    assert.deepEqual(await reminders.getPrefs(userId), next);
    await assert.rejects(reminders.savePrefs(userId, { motivation: 'no' }), /on or off/);
  });
});

describe('ReminderLogRepo', () => {
  it('claims a slot once per (user, kind, channel, day) and can release it', async () => {
    const slot = { userId, kind: 'log_nudge', channel: 'inapp', day: today, variant: 1 };
    assert.equal(await ReminderLogRepo.claim(slot), true);
    assert.equal(await ReminderLogRepo.claim(slot), false);
    const rows = await ReminderLogRepo.listLast30Days(userId, today);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].d, today);
    assert.equal(rows[0].days_ago, 0);
    assert.equal(rows[0].variant, 1);
    await ReminderLogRepo.release(slot);
    assert.equal((await ReminderLogRepo.listLast30Days(userId, today)).length, 0);
  });
});

describe('activity fact queries', () => {
  it('count / distinct-day / streak style queries match the stored calendar days', async () => {
    const d1 = shift(today, -1);
    const d2 = shift(today, -2);
    await prisma.food_logs.create({ data: { user_id: userId, food_name: 'rice', logged_at: at(today) } });
    await prisma.food_logs.create({ data: { user_id: userId, food_name: 'egg', logged_at: at(d2) } });
    await prisma.workout_logs.createMany({ data: [
      { user_id: userId, status: 'completed', start_time: at(d1), duration_seconds: 1800, paused_seconds: 300 },
      { user_id: userId, status: 'completed', start_time: at(d2), duration_seconds: 600 },
      { user_id: userId, status: 'cancelled', start_time: at(today) },
    ] });
    await prisma.bmi_records.createMany({ data: [
      { user_id: userId, weight_kg: 80, recorded_at: at(shift(today, -3)) },
      { user_id: userId, weight_kg: 78.5, recorded_at: at(today) },
    ] });

    assert.equal(await FoodLogRepo.countOnDay(userId, today), 1);
    assert.equal(await WorkoutLogRepo.countOnDay(userId, today), 0); // cancelled is excluded
    assert.equal(await BmiRecordRepo.countOnDay(userId, today), 1);
    assert.equal(await WorkoutLogRepo.daysSinceLastCompleted(userId, today), 1);
    assert.equal(await WorkoutLogRepo.completedDayCountLast7(userId, today), 2);
    assert.deepEqual(await WorkoutLogRepo.completedDaysSince(userId, today, 14), [d1, d2]);
    assert.deepEqual((await FoodLogRepo.distinctDaysAfter(userId, today, 7)).sort(), [d2, today].sort());
    assert.deepEqual(await BmiRecordRepo.weightsAfter(userId, today, 7), ['80', '78.5']);
    assert.deepEqual(await WorkoutLogRepo.weeklySummary(userId, today), { workouts: 2, secs: 1500 + 600 + 0 });
    assert.equal(await FoodLogRepo.latestDay(userId), today);
    assert.equal(await WorkoutLogRepo.latestDay(userId), today);
    assert.equal(await UserRepo.findNameById(userId), 'Remind Tester');
    assert.equal(await UserRepo.findNameById(0), null);
  });

  it('empty accounts return null / zero instead of throwing', async () => {
    const other = await prisma.users.create({ data: { name: 'Empty', email: `repo-r2-${stamp}@example.com`, password: 'x' } });
    try {
      assert.equal(await WorkoutLogRepo.daysSinceLastCompleted(other.id, today), null);
      assert.equal(await FoodLogRepo.latestDay(other.id), null);
      assert.deepEqual(await WorkoutLogRepo.weeklySummary(other.id, today), { workouts: 0, secs: 0 });
      assert.deepEqual(await BmiRecordRepo.weightsAfter(other.id, today, 7), []);
    } finally {
      await prisma.users.delete({ where: { id: other.id } });
    }
  });
});

describe('UserRepo.listActiveMembersWithGoal', () => {
  it('returns onboarded active members with their latest active goal', async () => {
    const [me] = await UserRepo.listActiveMembersWithGoal([userId]);
    assert.equal(me.id, userId);
    assert.equal(me.goal_type, 'LOSE_WEIGHT');
    assert.equal(me.is_verified, true);
    assert.deepEqual(await UserRepo.listActiveMembersWithGoal([0]), []);
  });
});

describe('reminder.service end to end', () => {
  it('runOnce sends in-app reminders for the hour, once, and stores the claim', async () => {
    const summary = await reminders.runOnce({ hour: 8, weekday: 3, userIds: [userId], now: new Date() });
    assert.equal(summary.users, 1);
    const log = await prisma.reminder_log.findMany({ where: { user_id: userId } });
    assert.equal(log.length, summary.inApp);
    const again = await reminders.runOnce({ hour: 8, weekday: 3, userIds: [userId], now: new Date() });
    assert.equal(again.inApp, 0); // already claimed today (cooldown / unique key)
  });

  it('sendTest writes a notification for the user', async () => {
    const before = await prisma.notifications.count({ where: { user_id: userId } });
    const out = await reminders.sendTest(userId, 'no_log');
    assert.equal(out.kind, 'no_log');
    assert.ok(out.message.length > 0);
    assert.equal(await prisma.notifications.count({ where: { user_id: userId } }), before + 1);
    await assert.rejects(reminders.sendTest(userId, 'nope'), /Choose a reminder type/);
  });
});
