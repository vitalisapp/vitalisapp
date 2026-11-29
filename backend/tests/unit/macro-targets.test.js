// One source of truth for calorie/macro targets: an explicit override
// (user_nutrient_goals) beats the plan value (fitness_goals), and the AI
// summary's calorie math includes credited exercise burn like the screens do.
const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const db = require('../../src/config/db');
const nutrient = require('../../src/services/nutrientGoals.service');
const ai = require('../../src/services/ai.service');

const realExecute = db.execute;
afterEach(() => { db.execute = realExecute; });
const stubRows = (rows) => { db.execute = async () => [rows]; };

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
    db.execute = async () => { throw Object.assign(new Error('no table'), { code: 'ER_NO_SUCH_TABLE' }); };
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

  it('clearPlanOverrides deactivates only the four plan-derived nutrients', async () => {
    let sql = ''; let args = null;
    await nutrient.clearPlanOverrides({ execute: async (q, a) => { sql = q; args = a; return [{}]; } }, 7);
    assert.match(sql, /is_active = 0/);
    assert.match(sql, /'CALORIES','PROTEIN','CARBOHYDRATES','FAT'/);
    assert.doesNotMatch(sql, /STEPS/);
    assert.deepEqual(args, [7]);
  });

  it('clearPlanOverrides never throws', async () => {
    await assert.doesNotReject(nutrient.clearPlanOverrides({ execute: async () => { throw new Error('boom'); } }, 7));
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
  it('weight drift recalculates targets AND retires stale overrides', async () => {
    const goals = require('../../src/services/goals.service');
    const calls = [];
    db.execute = async (sql, args) => {
      calls.push(String(sql));
      if (/SELECT \* FROM fitness_goals WHERE user_id/.test(sql)) {
        return [[{ id: 5, goal_type: 'LOSE_WEIGHT', height_cm: 170, weight_kg: 90, dob: '1995-01-01', sex: 'female', activity_level: 'MODERATE', pace: 'steady', status: 'active', secondary_goals: '' }]];
      }
      if (/FROM bmi_records/.test(sql)) return [[{ weight_kg: 84 }]];
      if (/calibrated_weight_kg FROM/.test(sql)) return [[{ calibrated_weight_kg: null }]];
      if (/SELECT \* FROM fitness_goals WHERE id/.test(sql)) return [[{ id: 5, goal_type: 'LOSE_WEIGHT', daily_kcal: 1700, protein_g: 150 }]];
      return [{}];
    };
    const out = await goals.recalibrateGoal(1);
    assert.equal(out.recalibrated, true);
    assert.ok(calls.some((q) => /UPDATE fitness_goals SET daily_kcal/.test(q)), 'targets recomputed');
    assert.ok(calls.some((q) => /UPDATE user_nutrient_goals SET is_active = 0/.test(q)), 'stale overrides retired');
  });

  it('small weight change does nothing (threshold kept)', async () => {
    const goals = require('../../src/services/goals.service');
    const calls = [];
    db.execute = async (sql) => {
      calls.push(String(sql));
      if (/SELECT \* FROM fitness_goals WHERE user_id/.test(sql)) return [[{ id: 5, goal_type: 'LOSE_WEIGHT', height_cm: 170, weight_kg: 90 }]];
      if (/FROM bmi_records/.test(sql)) return [[{ weight_kg: 89 }]];
      if (/calibrated_weight_kg FROM/.test(sql)) return [[{ calibrated_weight_kg: null }]];
      return [{}];
    };
    const out = await goals.recalibrateGoal(1);
    assert.equal(out.recalibrated, false);
    assert.ok(!calls.some((q) => /user_nutrient_goals/.test(q)));
  });
});
