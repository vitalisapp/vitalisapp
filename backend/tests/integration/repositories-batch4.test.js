// Repositories (batch 4: profile, goals, nutrient goals) against the isolated *_test schema.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { assertTestEnvironment } = require('../jest/helpers/env-guard');
assertTestEnvironment();

const prisma = require('../../src/config/prisma');
const goals = require('../../src/services/goals.service');
const profile = require('../../src/services/profile.service');
const nutrient = require('../../src/services/nutrientGoals.service');

let userId;
let otherId;
const stamp = Date.now();

const goalFields = (over = {}) => ({
  weight: 90, height: 170, dob: '1995-03-14', sex: 'Female', activity: 'MODERATELY_ACTIVE', goal: 'LOSE_WEIGHT',
  pace: 'MODERATE', focus: 'FAT_LOSS', exerciseFreq: '3-4', target: 80, sleepHours: 7.5,
  secondaryGoals: ['BUILD_MUSCLE'], targetDate: '2027-06-30', experienceLevel: 'BEGINNER', ...over,
});

before(async () => {
  userId = (await prisma.users.create({ data: { name: 'Goal Tester', email: `repo-g-${stamp}@example.com`, password: 'x' } })).id;
  otherId = (await prisma.users.create({ data: { name: 'Other', email: `repo-g2-${stamp}@example.com`, password: 'x', phone: `+6391${String(stamp).slice(-8)}` } })).id;
});

after(async () => {
  await prisma.users.deleteMany({ where: { id: { in: [userId, otherId].filter(Boolean) } } });
  await prisma.$disconnect();
  await require('../../src/config/db').end().catch(() => {});
});

describe('goals.service (transactional createGoal)', () => {
  it('creates the goal, archives the old one, updates the user + profile and returns a record', async () => {
    await nutrient.upsertGoal(userId, 'PROTEIN', 111); // override that a new goal must retire

    const first = await goals.createGoal(userId, goalFields());
    assert.equal(first.goal.goalType, 'LOSE_WEIGHT');
    assert.equal(first.goal.heightCm, 170);
    assert.equal(first.goal.weightKg, 90);
    assert.equal(first.goal.targetWeightKg, 80);
    assert.equal(first.goal.dob, '1995-03-14', 'DATE round-trips without a timezone shift');
    assert.equal(first.goal.targetDate, '2027-06-30');
    assert.deepEqual(first.goal.secondaryGoals, ['BUILD_MUSCLE']);
    assert.equal(first.goal.experienceLevel, 'BEGINNER');
    assert.equal(first.goal.sleepHours, 7.5);
    assert.equal(first.goal.status, 'active');
    assert.equal(first.goal.dailyKcal, first.plan.dailyKcal);

    const user = await prisma.users.findUnique({ where: { id: userId } });
    assert.equal(user.fitness_goal, 'LOSE_WEIGHT');
    const prof = await prisma.user_profiles.findUnique({ where: { user_id: userId } });
    assert.equal(Number(prof.height_cm), 170);
    assert.equal(Number(prof.weight_kg), 90);
    assert.deepEqual(await nutrient.getGoals(userId), [], 'plan-bound overrides were retired');

    const second = await goals.createGoal(userId, goalFields({ goal: 'MAINTAIN_WEIGHT', weight: 88 }));
    const rows = await prisma.fitness_goals.findMany({ where: { user_id: userId }, orderBy: { id: 'asc' } });
    assert.deepEqual(rows.map((r) => r.status), ['archived', 'active']);
    assert.equal((await goals.getActiveGoalRow(userId)).id, second.goal.id);
  });

  it('rolls everything back when a step fails', async () => {
    const before = await prisma.fitness_goals.findMany({ where: { user_id: userId, status: 'active' } });
    await assert.rejects(goals.createGoal(userId, goalFields({ exerciseFreq: 'x'.repeat(200) })));
    const after = await prisma.fitness_goals.findMany({ where: { user_id: userId, status: 'active' } });
    assert.deepEqual(after.map((r) => r.id), before.map((r) => r.id), 'old goal still active, nothing half-written');
  });

  it('updateExperience / identity / progress / recalibration', async () => {
    const row = await goals.getActiveGoalRow(userId);
    assert.equal(typeof row.height_cm, 'string', 'decimals stay strings like mysql2 returned');
    assert.ok(row.dob instanceof Date);

    await goals.updateExperience(row.id, 'ADVANCED');
    assert.equal((await goals.getActiveGoalRow(userId)).experience_level, 'ADVANCED');

    const updated = await goals.updateActiveGoalIdentity(row, '1990-01-02', 'male');
    assert.equal(updated.dob, '1990-01-02');
    assert.equal(updated.sex, 'male');

    assert.ok(Number.isNaN(await goals.getLatestBmiWeight(userId)));
    await prisma.bmi_records.create({ data: { user_id: userId, weight_kg: 80, height_cm: 170 } });
    assert.equal(await goals.getLatestBmiWeight(userId), 80);
    const prog = await goals.computeProgress(userId, goals.toRecord(await goals.getActiveGoalRow(userId)));
    assert.equal(prog.currentWeightKg, 80);

    const recal = await goals.recalibrateGoal(userId); // 88 -> 80 is a big drift
    assert.equal(recal.recalibrated, true);
    const stored = await prisma.fitness_goals.findUnique({ where: { id: row.id } });
    assert.equal(stored.calibrated_weight_kg, 80);
    assert.ok(stored.calibrated_at instanceof Date);
    const again = await goals.recalibrateGoal(userId);
    assert.equal(again.recalibrated, false);
    assert.equal(again.reason, 'BELOW_THRESHOLD');
  });
});

describe('nutrientGoals.service', () => {
  it('upserts, lists with the legacy 0/1 flag, overrides plan values, deactivates', async () => {
    const list = await nutrient.upsertGoal(userId, 'PROTEIN', 150);
    assert.deepEqual(list, [{ nutrient: 'PROTEIN', target_value: '150', is_active: 1 }]);
    await nutrient.upsertGoal(userId, 'STEPS', 9000);
    const full = await nutrient.getGoals(userId);
    assert.deepEqual(full.map((g) => g.nutrient), ['PROTEIN', 'STEPS']);
    assert.ok(full[0].created_at instanceof Date);

    assert.equal((await nutrient.getTargetOverrides(userId)).proteinG, 150);
    assert.equal((await nutrient.applyTargetOverrides(userId, { proteinG: 100, dailyKcal: 2000 })).proteinG, 150);

    const after = await nutrient.deactivateGoal(userId, 'PROTEIN');
    assert.deepEqual(after.map((g) => g.nutrient), ['STEPS']);
    assert.deepEqual(await nutrient.getTargetOverrides(userId), {});
  });
});

describe('profile.service', () => {
  it('saves contact data, reads the joined profile with onboarding, handles missing users', async () => {
    assert.equal(await profile.updateProfile(0, { fullName: 'x', contact: null, bio: null, avatar: null }), false);
    assert.equal(await profile.updateProfile(userId, { fullName: 'Goal Renamed', contact: '0917', bio: 'hello', avatar: 'data:x' }), true);

    const p = await profile.getProfile(userId);
    assert.equal(p.fullName, 'Goal Renamed');
    assert.equal(p.contact, '0917');
    assert.equal(p.bio, 'hello');
    assert.equal(p.avatar_url, 'data:x');
    assert.equal(p.height_cm, '170');
    assert.equal(p.onboarding.goalType, 'MAINTAIN_WEIGHT');
    assert.equal(typeof p.onboarding.heightCm, 'number');
    assert.deepEqual(p.onboarding.secondaryGoals, ['BUILD_MUSCLE']);
    assert.equal(p.onboarding.targetDate, '2027-06-30');
    assert.equal(await profile.getProfile(0), null);

    // saving contact info must not wipe the BMI-owned height/weight
    assert.equal((await profile.getProfile(userId)).height_cm, '170');
  });

  it('updates the phone, resets verification, rejects duplicates', async () => {
    const phone = `+6392${String(stamp).slice(-8)}`;
    assert.deepEqual(await profile.updatePhone(userId, phone), { changed: true });
    assert.deepEqual(await profile.updatePhone(userId, phone), { changed: false });
    assert.deepEqual(await profile.updatePhone(0, phone), { changed: false });

    const taken = (await prisma.users.findUnique({ where: { id: otherId } })).phone;
    await assert.rejects(profile.updatePhone(userId, taken), (e) => e.code === 'PHONE_TAKEN' && e.status === 409 || e.statusCode === 409);
    assert.deepEqual(await profile.updatePhone(userId, null), { changed: true });
  });
});
