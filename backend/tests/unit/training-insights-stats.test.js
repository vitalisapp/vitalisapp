// tests/unit/training-insights-stats.test.js — collectStats() wiring (stubbed repositories, no network).
// Regression: the 7-day average, both volume totals and this week's minutes
// must reach the stats object from what the repositories return.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');

const workoutRepo = require('../../src/repositories/WorkoutLogRepo');
const setRepo = require('../../src/repositories/WorkoutSetRepo');
const originals = [[workoutRepo, { ...workoutRepo }], [setRepo, { ...setRepo }]];
let collectStats;

before(() => {
  workoutRepo.countByStatusSince = async () => [{ status: 'completed', n: 4 }];
  workoutRepo.avgCompletedSecondsLast7Days = async () => 1800;
  workoutRepo.recentRatings = async () => [3];
  workoutRepo.recentDistinctDays = async () => [];
  workoutRepo.activeMinutesLast7Days = async () => 5400;
  workoutRepo.weeklyActiveMinutes = async () => [{ yw: 202647, mins: 60 }];
  // The "previous 14 days" window is the one that reaches back 28 days.
  setRepo.volumeBetween = async (userId, { fromDaysAgo }) => (fromDaysAgo === 28 ? 500 : 1200);

  const servicePath = require.resolve('../../src/services/trainingInsights.service');
  delete require.cache[servicePath];
  ({ collectStats } = require(servicePath));
});

after(() => {
  for (const [r, o] of originals) Object.assign(r, o);
});

describe('collectStats — aggregate rows', () => {
  it('maps the repository aggregates onto the stats object', async () => {
    const stats = await collectStats(1);
    assert.equal(stats.avgMinutes7d, 30, '1800s average → 30 min');
    assert.equal(stats.volumeLast14, 1200);
    assert.equal(stats.volumePrev14, 500);
    assert.equal(stats.minutesThisWeek, 90, '5400 → 90 min');
    assert.equal(stats.completed, 4);
    assert.deepEqual(stats.recentRatings, [3]);
  });
});
