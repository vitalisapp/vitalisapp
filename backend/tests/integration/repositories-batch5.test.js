// Repositories (batch 5: allergies, training preferences, BMI) against the isolated *_test schema.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { assertTestEnvironment } = require('../jest/helpers/env-guard');
assertTestEnvironment();

const prisma = require('../../src/config/prisma');
const allergies = require('../../src/services/allergies.service');
const trainingPrefs = require('../../src/services/trainingPrefs.service');
const bmi = require('../../src/services/bmi.service');

let userId;
const stamp = Date.now();

before(async () => {
  userId = (await prisma.users.create({ data: { name: 'Batch5', email: `repo-b5-${stamp}@example.com`, password: 'x' } })).id;
});

after(async () => {
  if (userId) await prisma.users.delete({ where: { id: userId } });
  await prisma.$disconnect();
  await require('../../src/config/db').end().catch(() => {});
});

describe('allergies.service', () => {
  it('returns [] for none, replaces the whole list, dedupes, clears', async () => {
    assert.deepEqual(await allergies.getAllergies(userId), []);
    await allergies.setAllergies(userId, ['Peanuts', 'Shrimp', 'peanuts']);
    assert.deepEqual(await allergies.getAllergies(userId), ['Peanuts', 'Shrimp']);
    await allergies.setAllergies(userId, ['Milk']);
    assert.deepEqual(await allergies.getAllergies(userId), ['Milk']);
    await allergies.setAllergies(userId, []);
    assert.deepEqual(await allergies.getAllergies(userId), []);
    assert.deepEqual(await allergies.getAllergies(0), []);
  });
});

describe('trainingPrefs.service', () => {
  it('returns null before any save, then saves, merges and toggles excluded exercises', async () => {
    assert.equal(await trainingPrefs.get(userId), null);
    const saved = await trainingPrefs.save(userId, {
      equipment: ['Dumbbells'], preferred_days: [1, 3], session_duration_mins: 45, workout_location: 'home',
    });
    assert.deepEqual(saved.equipment, ['Dumbbells']);
    assert.deepEqual(saved.preferredDays, [1, 3]);
    assert.equal(saved.sessionDurationMins, 45);
    assert.equal(saved.workoutLocation, 'home');
    assert.deepEqual(saved.excludedExercises, []);
    assert.ok(saved.updatedAt instanceof Date);

    const withExclusion = await trainingPrefs.setExerciseExcluded(userId, 'Burpees', true);
    assert.deepEqual(withExclusion.excludedExercises, ['Burpees']);
    assert.deepEqual(withExclusion.equipment, ['Dumbbells'], 'other fields preserved');
    const without = await trainingPrefs.setExerciseExcluded(userId, 'burpees', false);
    assert.deepEqual(without.excludedExercises, []);
    await assert.rejects(trainingPrefs.setExerciseExcluded(userId, '  ', true), /Choose an exercise/);
  });
});

describe('bmi.service', () => {
  it('saves a weigh-in (+ profile), lists newest first with formatted dates, pages and summarises by year', async () => {
    const first = await bmi.saveBmi(userId, { weight: 80, height: 170, bmi: bmi.computeBmi(80, 170), age: null, gender: null });
    assert.ok(first.id);
    assert.equal(first.category.length > 0, true);
    const second = await bmi.saveBmi(userId, { weight: 78, height: 170, bmi: bmi.computeBmi(78, 170), age: 30, gender: 'male' });
    assert.ok(second.id > first.id);

    const prof = await prisma.user_profiles.findUnique({ where: { user_id: userId } });
    assert.equal(Number(prof.weight_kg), 78);

    const page = await bmi.listRecords(userId, 1, 0);
    assert.equal(page.total, 2);
    assert.equal(page.records.length, 1);
    assert.equal(page.records[0].id, second.id);
    assert.match(page.records[0].recorded_at, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
    assert.equal(page.records[0].weight_kg, '78');
    const page2 = await bmi.listRecords(userId, 1, 1);
    assert.equal(page2.records[0].id, first.id);

    const summary = await bmi.yearlySummary(userId);
    assert.equal(summary.years.length, 1);
    assert.equal(summary.years[0].readings, 2);
    assert.equal(summary.years[0].lastWeightKg, 78);
    assert.equal(summary.daysSinceLast, 0);
    assert.equal(summary.checkDue, false);
  });
});
