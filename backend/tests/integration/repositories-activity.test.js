// Activity feature (runs, stats, kudos) against the isolated *_test schema.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { assertTestEnvironment } = require('../jest/helpers/env-guard');
assertTestEnvironment();

const prisma = require('../../src/config/prisma');
const activity = require('../../src/services/activity.service');

let userId;
let otherId;
const stamp = Date.now();

before(async () => {
  userId = (await prisma.users.create({ data: { name: 'Runner', email: `repo-a-${stamp}@example.com`, password: 'x' } })).id;
  otherId = (await prisma.users.create({ data: { name: 'Fan', email: `repo-a2-${stamp}@example.com`, password: 'x' } })).id;
});

after(async () => {
  for (const id of [userId, otherId]) if (id) await prisma.users.delete({ where: { id } });
  await prisma.$disconnect();
  await require('../../src/config/db').end().catch(() => {});
});

describe('activity (activity.service + ActivityLogRepo/ActivityKudoRepo)', () => {
  let runId;

  it('saves a run with measured calories, pace and local date', async () => {
    const res = await activity.saveActivity(userId, {
      duration: 1800, distance: 5, measured_calories: 320, is_gps: 1, route: [{ lat: 1, lng: 2 }, { lat: 1.1, lng: 2.1 }], local_date: '2026-03-05',
    });
    assert.equal(res.success, true);
    assert.equal(res.calories, 320);
    assert.equal(res.calories_source, 'measured');
    runId = res.id;
    const row = await activity.getDetail(runId, userId);
    assert.equal(row.pace, `6'00"`);
    assert.equal(row.local_date, '2026-03-05');
    assert.equal(row.is_gps, 1);
    assert.equal(row.calories_source, 'measured');
    assert.equal(JSON.parse(row.route).length, 2);
    assert.equal(await activity.getDetail(runId, otherId), null);
  });

  it('defaults local_date to the DB today and estimates calories', async () => {
    const res = await activity.saveActivity(userId, { duration: 600, distance: 1.2 });
    assert.equal(res.calories_source, 'estimated');
    assert.ok(res.calories > 0);
    const row = await activity.getDetail(res.id, userId);
    assert.match(row.local_date, /^\d{4}-\d{2}-\d{2}$/);
  });

  it('edits only own runs and re-estimates', async () => {
    assert.equal(await activity.updateActivity(runId, otherId, { duration: 10 }), null);
    const u = await activity.updateActivity(runId, userId, { duration: 3600, distance: 10 });
    assert.equal(u.pace, `6'00"`);
    assert.equal(u.calories_source, 'estimated');
    assert.ok(u.calories > 0);
  });

  it('stats: totals, best run, legacy zero-calorie rows get an estimate', async () => {
    await prisma.activity_logs.create({ data: { user_id: userId, duration: 1200, distance: 3, calories: 0 } });
    const { stats } = await activity.getStats(userId);
    assert.equal(stats.totalActivities, 3);
    assert.equal(Number(stats.totalDistance), 14.2); // 10 + 1.2 + 3
    assert.equal(stats.totalDuration, 3600 + 600 + 1200);
    assert.ok(stats.totalCalories > 0);
    assert.equal(Number(stats.bestRun.distance), 10);
    assert.equal(stats.totalRuns, 3);
  });

  it('kudos toggle, counts and listing', async () => {
    assert.equal(await activity.toggleKudos(999999999, otherId), null);
    assert.deepEqual(await activity.toggleKudos(runId, otherId), { kudos: true, kudos_count: 1 });
    const own = await activity.toggleKudos(runId, userId);
    assert.equal(own.kudos_count, 2);

    const list = await activity.getAllForUser(userId);
    const mine = list.find((r) => r.id === runId);
    assert.equal(mine.kudos_count, 2);
    assert.equal(mine.kudos_given, true);
    assert.ok(list.every((r) => Number(r.calories) > 0)); // zero-calorie rows get an estimate
    assert.equal((await activity.getAllForUser(otherId)).length, 0);

    assert.deepEqual(await activity.toggleKudos(runId, otherId), { kudos: false, kudos_count: 1 });
  });

  it('deletes only own runs (kudos cascade)', async () => {
    assert.equal(await activity.deleteActivity(runId, otherId), false);
    assert.equal(await activity.deleteActivity(runId, userId), true);
    assert.equal(await prisma.activity_kudos.count({ where: { activity_id: runId } }), 0);
    assert.equal(await activity.getActivityById(runId), null);
  });
});
