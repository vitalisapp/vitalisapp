// One source of truth for calorie/macro targets: an explicit override
// (user_nutrient_goals) beats the plan value (fitness_goals), and the AI
// summary's calorie math includes credited exercise burn like the screens do.
const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const repo = require('../../src/repositories/UserNutrientGoalRepo');
const nutrient = require('../../src/services/nutrientGoals.service');
const ai = require('../../src/services/ai.service');

const real = { ...repo };
afterEach(() => { Object.assign(repo, real); });
const stubRows = (rows) => { repo.listActivePlanTargets = async () => rows; };

describe('effective macro targets', () => {
  it('override wins over the plan value (140 beats 154)', async () => {
    stubRows([{ nutrient: 'PROTEIN', target_value: '140.00' }]);
    const out = await nutrient.applyTargetOverrides(1, { proteinG: 154, dailyKcal: 2000, carbsG: 200, fatG: 60 });
    assert.equal(out.proteinG, 140);
    assert.equal(out.dailyKcal, 2000, 'untouched fields keep the plan value');
  });

  it('no override leaves the plan value alone', async () => {
    stubRows([]);
    const rec = { proteinG: 154 };
    assert.deepEqual(await nutrient.applyTargetOverrides(1, rec), rec);
  });

  it('ignores zero, junk and non-plan nutrients (STEPS never overrides)', async () => {
    stubRows([
      { nutrient: 'PROTEIN', target_value: '0' },
      { nutrient: 'FAT', target_value: 'abc' },
      { nutrient: 'CALORIES', target_value: '1800' },
    ]);
    const out = await nutrient.applyTargetOverrides(1, { proteinG: 154, fatG: 60, dailyKcal: 2000 });
    assert.equal(out.proteinG, 154);
    assert.equal(out.fatG, 60);
    assert.equal(out.dailyKcal, 1800);
  });

  it('fails soft when the table is missing', async () => {
    repo.listActivePlanTargets = async () => { throw Object.assign(new Error('no table'), { code: 'P2021' }); };
    const rec = { proteinG: 154 };
    assert.deepEqual(await nutrient.applyTargetOverrides(1, rec), rec);
  });

  it('applies to snake_case rows, only for columns the row selects', async () => {
    stubRows([{ nutrient: 'PROTEIN', target_value: 140 }, { nutrient: 'FAT', target_value: 50 }]);
    const out = await nutrient.applyTargetOverridesToRow(1, { goal_type: 'LOSE_WEIGHT', protein_g: 154, daily_kcal: 2000 });
    assert.equal(out.protein_g, 140);
    assert.equal(out.daily_kcal, 2000);
    assert.ok(!('fat_g' in out), 'no column is invented');
  });

  it('null record passes through', async () => {
    assert.equal(await nutrient.applyTargetOverrides(1, null), null);
    assert.equal(await nutrient.applyTargetOverridesToRow(1, null), null);
  });

  it('clearPlanOverrides retires the plan overrides for that user, inside the given transaction', async () => {
    let seen;
    repo.deactivatePlanOverrides = async (userId, tx) => { seen = { userId, tx }; };
    const tx = { marker: 'tx' };
    await nutrient.clearPlanOverrides(tx, 7);
    assert.deepEqual(seen, { userId: 7, tx });
  });

  it('clearPlanOverrides never throws', async () => {
    repo.deactivatePlanOverrides = async () => { throw new Error('boom'); };
    await assert.doesNotReject(nutrient.clearPlanOverrides(undefined, 7));
  });
});

describe('AI summary applies credited exercise burn', () => {
  const goal = { goal_type: 'MAINTAIN_WEIGHT', daily_kcal: 1800, protein_g: 140, carbs_g: 200, fat_g: 60 };
  const metrics = (extra = {}) => ({ kcalToday: 500, proteinToday: 24, carbsToday: 50, fatToday: 10, burnCreditedKcal: 0, workoutMinsToday: 0, ...extra });

  it('kcalBudget = base target + credit', () => {
    assert.equal(ai.kcalBudget(goal, metrics({ burnCreditedKcal: 101 })), 1901);
    assert.equal(ai.kcalBudget(goal, metrics()), 1800);
    assert.equal(ai.kcalBudget({ goal_type: 'X', daily_kcal: null }, metrics({ burnCreditedKcal: 50 })), null);
  });

  it('kcal gap matches the Dashboard formula (goal + credited − eaten)', () => {
    const n = ai.buildNutritionSection(goal, metrics({ burnCreditedKcal: 101 }));
    assert.equal(n.gaps.kcal, 1800 + 101 - 500);
    assert.equal(ai.buildNutritionSection(goal, metrics()).gaps.kcal, 1300);
  });

  it('protein gap uses the (override-applied) protein target', () => {
    const n = ai.buildNutritionSection(goal, metrics());
    assert.equal(n.gaps.protein, 140 - 24);
  });

  it('rule summary shows the budget and where the credit came from', () => {
    const s = ai.buildRuleSummary({ workoutGoalMin: 30 }, goal, metrics({ burnCreditedKcal: 101 }), '', null, null);
    assert.match(s.bullets[0], /of 1,901 kcal/);
    assert.match(s.bullets[0], /incl\. 101 from exercise/);
    assert.match(s.bullets[0], /protein 24\/140 g/);
  });

  it('no credit → output unchanged from before', () => {
    const s = ai.buildRuleSummary({ workoutGoalMin: 30 }, goal, metrics(), '', null, null);
    assert.match(s.bullets[0], /of 1,800 kcal today · protein/);
    assert.doesNotMatch(s.bullets[0], /incl\./);
  });
});

describe('adaptive recalibration keeps adapting', () => {
  // goals.service reaches the DB only through repositories; the transaction is
  // stubbed so nothing touches a real database.
  const prisma = require('../../src/config/prisma');
  const fitnessRepo = require('../../src/repositories/FitnessGoalRepo');
  const bmiRepo = require('../../src/repositories/BmiRecordRepo');
  const originals = [fitnessRepo, bmiRepo].map((r) => [r, { ...r }]);
  const realTransaction = prisma.$transaction;
  afterEach(() => {
    for (const [r, o] of originals) Object.assign(r, o);
    prisma.$transaction = realTransaction;
  });

  const activeGoal = (over = {}) => ({
    id: 5, goal_type: 'LOSE_WEIGHT', height_cm: '170.0', weight_kg: '90.0', dob: new Date(1995, 0, 1), sex: 'female',
    activity_level: 'MODERATE', pace: 'steady', status: 'active', secondary_goals: '', ...over,
  });

  it('weight drift recalculates targets AND retires stale overrides', async () => {
    const goals = require('../../src/services/goals.service');
    const calls = [];
    prisma.$transaction = async (fn) => fn('TX');
    fitnessRepo.findActive = async () => activeGoal();
    fitnessRepo.findCalibratedWeight = async () => null;
    fitnessRepo.applyRecalibration = async (id, plan, weight, tx) => {
      calls.push({ op: 'recalibrate', id, weight, tx, kcal: plan.dailyKcal });
      return { id, goal_type: 'LOSE_WEIGHT', daily_kcal: plan.dailyKcal, protein_g: plan.proteinG };
    };
    bmiRepo.latestWeightKg = async () => 84;
    repo.deactivatePlanOverrides = async (userId, tx) => { calls.push({ op: 'retire', userId, tx }); };

    const out = await goals.recalibrateGoal(1);
    assert.equal(out.recalibrated, true);
    assert.equal(out.reason, 'DRIFT');
    const recal = calls.find((c) => c.op === 'recalibrate');
    assert.ok(recal, 'targets recomputed');
    assert.equal(recal.weight, 84);
    assert.equal(recal.tx, 'TX', 'runs inside the transaction');
    assert.ok(calls.some((c) => c.op === 'retire' && c.userId === 1 && c.tx === 'TX'), 'stale overrides retired');
  });

  it('small weight change does nothing (threshold kept)', async () => {
    const goals = require('../../src/services/goals.service');
    const calls = [];
    prisma.$transaction = async () => { throw new Error('must not write'); };
    fitnessRepo.findActive = async () => activeGoal();
    fitnessRepo.findCalibratedWeight = async () => null;
    fitnessRepo.applyRecalibration = async () => { calls.push('recalibrate'); };
    bmiRepo.latestWeightKg = async () => 89;
    repo.deactivatePlanOverrides = async () => { calls.push('retire'); };

    const out = await goals.recalibrateGoal(1);
    assert.equal(out.recalibrated, false);
    assert.equal(out.reason, 'BELOW_THRESHOLD');
    assert.deepEqual(calls, []);
  });

  it('reports why when there is nothing to recalibrate from', async () => {
    const goals = require('../../src/services/goals.service');
    fitnessRepo.findActive = async () => null;
    assert.equal((await goals.recalibrateGoal(1)).reason, 'NO_ACTIVE_GOAL');
    fitnessRepo.findActive = async () => activeGoal();
    bmiRepo.latestWeightKg = async () => null;
    assert.equal((await goals.recalibrateGoal(1)).reason, 'NO_WEIGH_IN');
  });
});
