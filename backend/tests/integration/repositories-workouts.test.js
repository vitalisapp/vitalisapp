// Workout feature (sessions, sets, energy burn, streaks) against the isolated *_test schema.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { assertTestEnvironment } = require('../jest/helpers/env-guard');
assertTestEnvironment();

const prisma = require('../../src/config/prisma');
const workouts = require('../../src/services/workoutLogs.service');
const energy = require('../../src/services/energy.service');
const streaks = require('../../src/services/streaks.service');

let userId;
let otherId;
const stamp = Date.now();
const pad = (n) => String(n).padStart(2, '0');
const localDay = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

before(async () => {
  userId = (await prisma.users.create({ data: { name: 'Workout', email: `repo-w-${stamp}@example.com`, password: 'x' } })).id;
  otherId = (await prisma.users.create({ data: { name: 'Other', email: `repo-w2-${stamp}@example.com`, password: 'x' } })).id;
});

after(async () => {
  for (const id of [userId, otherId]) if (id) await prisma.users.delete({ where: { id } });
  await prisma.$disconnect();
  await require('../../src/config/db').end().catch(() => {});
});

describe('workout session lifecycle (workoutLogs.service + WorkoutLogRepo/WorkoutSetRepo)', () => {
  it('start → pause → resume → end stores sets, calories and returns the summary', async () => {
    const { session_id, start_time } = await workouts.startWorkout(userId, 'squats');
    assert.ok(session_id && start_time);

    assert.deepEqual(await workouts.pauseWorkout(otherId, session_id), { outcome: 'not_found' });
    assert.deepEqual(await workouts.pauseWorkout(userId, session_id), { outcome: 'ok' });
    assert.deepEqual(await workouts.pauseWorkout(userId, session_id), { outcome: 'conflict', status: 'paused' });
    assert.deepEqual(await workouts.resumeWorkout(userId, session_id), { outcome: 'ok' });
    assert.deepEqual(await workouts.resumeWorkout(userId, session_id), { outcome: 'conflict', status: 'active' });

    const res = await workouts.endWorkout(userId, session_id, 'completed', 20, [
      { exercise_name: 'Squat', set_number: 1, reps: 10, weight_kg: 60 },
      { exercise_name: 'Squat', set_number: 2, reps: 10, weight_kg: 62.5 },
    ], 88);
    assert.equal(res.outcome, 'ok');
    assert.equal(res.log.status, 'completed');
    assert.equal(res.log.rep_count, 20);
    assert.equal(res.log.form_score, 88);
    assert.ok(res.log.end_time);

    const row = await prisma.workout_logs.findUnique({ where: { id: session_id } });
    assert.equal(row.form_score, 88);
    assert.equal(row.pause_started_at, null);
    assert.ok(row.duration_seconds >= 0);

    assert.deepEqual(await workouts.endWorkout(userId, session_id, 'completed', 1), { outcome: 'conflict', status: 'completed' });

    const detail = await workouts.getWorkoutDetail(userId, session_id);
    assert.equal(detail.sets.length, 2);
    assert.equal(detail.sets[1].weight_kg, '62.5');
    assert.equal(await workouts.getWorkoutDetail(otherId, session_id), null);

    const list = await workouts.listWorkouts(userId, { with_sets: true });
    const mine = list.find((l) => l.id === session_id);
    assert.equal(mine.set_rows, 2);
    assert.equal(mine.volume_kg, 1225); // 60*10 + 62.5*10
    assert.equal(mine.best_weight_kg, 62.5);
    assert.equal(mine.exercise_count, 1);
  });

  it('feedback only on completed sessions; null keeps stored values', async () => {
    const { session_id } = await workouts.startWorkout(userId, 'run');
    await assert.rejects(workouts.updateFeedback(userId, session_id, { difficulty_rating: 3 }), { code: 'SESSION_NOT_COMPLETED' });
    await workouts.endWorkout(userId, session_id, 'completed', 0);
    const a = await workouts.updateFeedback(userId, session_id, { difficulty_rating: 4, session_notes: ' felt good ' });
    assert.equal(a.log.difficulty_rating, 4);
    assert.equal(a.log.session_notes, 'felt good');
    const b = await workouts.updateFeedback(userId, session_id, { session_notes: null, difficulty_rating: null });
    assert.equal(b.log.difficulty_rating, 4);
    assert.equal(b.log.session_notes, 'felt good');
    assert.deepEqual(await workouts.updateFeedback(otherId, session_id, { difficulty_rating: 2 }), { outcome: 'not_found' });
  });

  it('manual entry is atomic, derives reps from sets and records calories', async () => {
    const log = await workouts.createManualWorkout(userId, {
      workout_type: 'Yoga', duration_minutes: 30,
      sets: [{ exercise_name: 'Plank', reps: 5 }, { exercise_name: 'Plank', set_number: 2, reps: 7 }],
    });
    assert.equal(log.status, 'completed');
    assert.equal(log.rep_count, 12);
    assert.equal(log.duration_seconds, 1800);
    assert.ok(log.calories_burned > 0);
    assert.equal(new Date(log.end_time) - new Date(log.start_time), 1800 * 1000);
    assert.equal(await prisma.workout_sets.count({ where: { workout_log_id: log.id } }), 2);

    // invalid sets reject before anything is written
    const before = await prisma.workout_logs.count({ where: { user_id: userId } });
    await assert.rejects(workouts.createManualWorkout(userId, { workout_type: 'x', duration_minutes: 5, sets: [{ exercise_name: 'A' }] }), { code: 'INVALID_SETS' });
    assert.equal(await prisma.workout_logs.count({ where: { user_id: userId } }), before);
  });

  it('history pagination, day filter, totals and calendar days', async () => {
    const all = await workouts.listWorkoutsPage(userId, { page: 1, limit: 2 });
    assert.equal(all.total, 3);
    assert.equal(all.pageCount, 2);
    assert.equal(all.logs.length, 2);
    assert.equal(all.stats.completed, 3);
    const last = await workouts.listWorkoutsPage(userId, { page: 99, limit: 2 });
    assert.equal(last.page, 2);
    assert.equal(last.logs.length, 1);

    const old = await prisma.workout_logs.create({
      data: { user_id: userId, workout_type: 'old', status: 'completed', rep_count: 5, start_time: new Date('2025-03-10T10:00:00Z') },
    });
    const day = await workouts.listWorkoutsPage(userId, { date: '2025-03-10' });
    assert.equal(day.total, 1);
    assert.equal(day.logs[0].id, old.id);
    assert.equal(day.stats.reps, 5);
    assert.equal((await workouts.listWorkoutsPage(userId, { date: '2025-03-11' })).total, 0);

    const days = await workouts.listWorkoutDays(userId, '2025-03');
    assert.deepEqual(days, { month: '2025-03', days: ['2025-03-10'] });
    await prisma.workout_logs.delete({ where: { id: old.id } });
  });
});

describe('energy burn + streaks (energy.service, streaks.service)', () => {
  it('weight falls back weigh-in → goal → profile → default', async () => {
    assert.equal(await energy.getUserWeightKg(userId), 70); // DEFAULT_WEIGHT_KG
    await prisma.user_profiles.create({ data: { user_id: userId, weight_kg: 81 } });
    assert.equal(await energy.getUserWeightKg(userId), 81);
    await prisma.bmi_records.create({ data: { user_id: userId, height_cm: 175, weight_kg: 79.5, bmi: 26, bmi_category: 'Overweight' } });
    assert.equal(await energy.getUserWeightKg(userId), 79.5);
  });

  it('burn per day sums manual + workouts + activities', async () => {
    const today = localDay();
    await prisma.daily_stats.create({ data: { user_id: userId, stat_date: new Date(`${today}T00:00:00.000Z`), calories_burned: 100 } });
    await prisma.activity_logs.create({ data: { user_id: userId, duration: 1800, distance: 5, calories: 250, local_date: new Date(`${today}T00:00:00.000Z`) } });
    const burn = await energy.getBurnForDay(userId, today);
    assert.equal(burn.manual, 100);
    assert.equal(burn.activities, 250);
    assert.ok(burn.workouts > 0);
    assert.equal(burn.total, burn.manual + burn.workouts + burn.activities);
  });

  it('streak counts today from a meal or a workout', async () => {
    await prisma.food_logs.create({ data: { user_id: userId, food_name: 'Egg', calories: 70 } });
    const s = await streaks.getStreakSummary(userId, localDay());
    assert.ok(s.current >= 1);
  });
});
