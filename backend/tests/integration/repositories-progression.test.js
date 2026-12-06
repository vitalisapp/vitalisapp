// Progression (levels, challenges) and training insights against the isolated *_test schema.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { assertTestEnvironment } = require('../jest/helpers/env-guard');
assertTestEnvironment();

const prisma = require('../../src/config/prisma');
const progression = require('../../src/services/progression.service');
const insights = require('../../src/services/trainingInsights.service');

let userId;
let otherId;
const stamp = Date.now();
const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000);

async function makeLog(data) {
  return prisma.workout_logs.create({ data: { user_id: userId, status: 'completed', duration_seconds: 600, ...data } });
}

before(async () => {
  userId = (await prisma.users.create({ data: { name: 'Prog', email: `repo-p-${stamp}@example.com`, password: 'x' } })).id;
  otherId = (await prisma.users.create({ data: { name: 'Prog2', email: `repo-p2-${stamp}@example.com`, password: 'x' } })).id;
});

after(async () => {
  for (const id of [userId, otherId]) if (id) await prisma.users.delete({ where: { id } });
  await prisma.$disconnect();
  await require('../../src/config/db').end().catch(() => {});
});

describe('progression (progression.service + UserRepo/WorkoutLogRepo/UserChallengeRepo)', () => {
  it('a new user is level 1 with no celebration; unknown users are rejected', async () => {
    const p = await progression.getProgression(userId);
    assert.equal(p.level, 1);
    assert.equal(p.celebrate, false);
    await assert.rejects(progression.getProgression(2147483000), { code: 'USER_NOT_FOUND' });
  });

  it('gathers stats from completed sessions', async () => {
    await makeLog({ workout_type: 'squat', rep_count: 80, difficulty_rating: 3, form_score: 80, start_time: hoursAgo(1), end_time: hoursAgo(0.9) });
    await makeLog({ workout_type: 'run', rep_count: 0, difficulty_rating: 4, start_time: hoursAgo(30), end_time: hoursAgo(29) });
    await makeLog({ workout_type: 'run', duration_seconds: 5, start_time: hoursAgo(2) }); // too short to count
    const stats = await progression.collectStats(userId);
    assert.equal(stats.sessions, 2);
    assert.ok(stats.sessionDates.length >= 1);
    assert.deepEqual(stats.ratings, [3, 4]);
    assert.deepEqual(stats.formScores, [80]);
  });

  it('a stored level is kept, celebrated once, and can be marked seen', async () => {
    await prisma.users.update({ where: { id: userId }, data: { progression_level: 2 } });
    const p = await progression.getProgression(userId);
    assert.ok(p.level >= 2);
    assert.equal(p.seenLevel, 1);
    assert.equal(p.celebrate, true);
    assert.deepEqual(await progression.markSeen(userId), { ok: true });
    const again = await progression.getProgression(userId);
    assert.equal(again.celebrate, false);
    assert.ok(again.seenLevel >= 2);
  });

  it('completes a challenge once, keeps the best value on repeats', async () => {
    const log = await makeLog({ workout_type: 'squat', rep_count: 80, start_time: hoursAgo(1), end_time: new Date() });
    const first = await progression.completeChallenge(userId, 'squat_75', log.id);
    assert.deepEqual(first, { completed: true, achieved: 80, target: 75, firstTime: true });

    const better = await makeLog({ workout_type: 'squat', rep_count: 90, start_time: hoursAgo(1), end_time: new Date() });
    assert.equal((await progression.completeChallenge(userId, 'squat_75', better.id)).firstTime, false);
    const worse = await makeLog({ workout_type: 'squat', rep_count: 76, start_time: hoursAgo(1), end_time: new Date() });
    assert.equal((await progression.completeChallenge(userId, 'squat_75', worse.id)).firstTime, false);

    const row = await prisma.user_challenges.findFirst({ where: { user_id: userId, challenge_key: 'squat_75' } });
    assert.equal(row.best_value, 90);
    assert.equal(await prisma.user_challenges.count({ where: { user_id: userId } }), 1);

    const p = await progression.getProgression(userId);
    const view = p.challenges.find((c) => c.key === 'squat_75');
    assert.equal(view.completed, true);
    assert.equal(view.bestValue, 90);
  });

  it('hold challenges sum the set durations; foreign, old and wrong workouts are refused', async () => {
    const plank = await makeLog({ workout_type: 'plank', rep_count: 0, duration_seconds: 300, start_time: hoursAgo(1), end_time: new Date() });
    await prisma.workout_sets.createMany({
      data: [
        { workout_log_id: plank.id, user_id: userId, exercise_name: 'Plank', set_number: 1, duration_seconds: 70 },
        { workout_log_id: plank.id, user_id: userId, exercise_name: 'Plank', set_number: 2, duration_seconds: 60 },
      ],
    });
    assert.equal((await progression.completeChallenge(userId, 'plank_120', plank.id)).achieved, 130);

    await assert.rejects(progression.completeChallenge(otherId, 'plank_120', plank.id), { code: 'LEVEL_LOCKED' });
    const old = await makeLog({ workout_type: 'squat', rep_count: 80, start_time: hoursAgo(50), end_time: hoursAgo(49) });
    await assert.rejects(progression.completeChallenge(userId, 'squat_75', old.id), { code: 'WORKOUT_TOO_OLD' });
    const wrong = await makeLog({ workout_type: 'run', rep_count: 80, start_time: hoursAgo(1), end_time: new Date() });
    await assert.rejects(progression.completeChallenge(userId, 'squat_75', wrong.id), { code: 'WRONG_EXERCISE' });
    await assert.rejects(progression.completeChallenge(userId, 'squat_75', 2147483000), { code: 'WORKOUT_NOT_FOUND' });
  });
});

describe('training insights (trainingInsights.service)', () => {
  it('summarises sessions, volume, ratings, streak and weekly minutes from the DB', async () => {
    const log = await makeLog({ workout_type: 'bench', rep_count: 10, difficulty_rating: 5, start_time: hoursAgo(1), end_time: new Date() });
    await prisma.workout_sets.create({ data: { workout_log_id: log.id, user_id: userId, exercise_name: 'Bench', set_number: 1, reps: 10, weight_kg: 50 } });
    const old = await makeLog({ workout_type: 'bench', start_time: hoursAgo(20 * 24), end_time: hoursAgo(20 * 24) });
    await prisma.workout_sets.create({ data: { workout_log_id: old.id, user_id: userId, exercise_name: 'Bench', set_number: 1, reps: 5, weight_kg: 40 } });

    const { stats, tips } = await insights.getInsights(userId);
    assert.ok(stats.completed >= 1);
    assert.equal(stats.volumeLast14 >= 500, true); // 10 × 50 from the recent set
    assert.equal(stats.volumePrev14, 200); // 5 × 40, the 20-day-old set
    assert.equal(stats.recentRatings[0], 5);
    assert.ok(stats.streak >= 1);
    assert.ok(stats.minutesThisWeek >= 0);
    assert.ok(Array.isArray(tips));

    const empty = await insights.collectStats(otherId);
    assert.equal(empty.totalSessions, 0);
    assert.equal(empty.volumeLast14, 0);
    assert.equal(empty.completionRate, null);
  });
});
