const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');

// Regression: suggestPlan destructured `[plans]` from the pool rows, leaving a
// single plan object, so plans.map() threw and Macro Coach always 500'd.
const geminiPath = require.resolve('../../src/config/gemini');
const gemini = require(geminiPath);
const realSuggest = gemini.suggestPlanForMeal;

// foodLogs.service reaches the DB only through repositories, so stub those.
const foodLogRepo = require('../../src/repositories/FoodLogRepo');
const planRepo = require('../../src/repositories/PlanRepo');
const goalRepo = require('../../src/repositories/FitnessGoalRepo');
const realRepos = [foodLogRepo, planRepo, goalRepo].map((r) => [r, { ...r }]);

const PLANS = [
  { id: 41, title: 'Iron Forge Protocol', tag: 'Strength', intensity: 'Advanced', duration: '8 Weeks', target_focus: 'Hypertrophy', description: '...', is_enrolled: 1 },
  { id: 42, title: 'Fat Loss HIIT', tag: 'Cardio', intensity: 'Beginner', duration: '4 Weeks', target_focus: 'Fat Loss', description: '...', is_enrolled: 0 },
];

let service;

before(() => {
  gemini.suggestPlanForMeal = async (meal, plans, dailyContext) => {
    assert.ok(Array.isArray(plans), 'plans must be an array');
    assert.equal(plans.length, PLANS.length);
    assert.equal(dailyContext.calorieGoal, 2000);
    return JSON.stringify({
      message: 'Nice balanced meal.',
      reasoning: 'Enrolled strength plan fits.',
      recommended_plan_id: 41,
      estimated_minutes: 45,
    });
  };

  foodLogRepo.caloriesToday = async () => 800;
  planRepo.listVisibleWithEnrollment = async () => PLANS;
  goalRepo.findActiveTargets = async () => ({ daily_kcal: 2000 });

  const servicePath = require.resolve('../../src/services/foodLogs.service');
  delete require.cache[servicePath];
  service = require(servicePath);
});

after(() => {
  gemini.suggestPlanForMeal = realSuggest;
  for (const [r, original] of realRepos) Object.assign(r, original);
});

describe('macro coach suggestPlan', () => {
  it('reads plan rows as an array and returns the recommended plan', async () => {
    const out = await service.suggestPlan(1, {
      food_name: 'Pancit',
      calories: 320,
      protein: 12,
      carbs: 48,
      fat: 8,
    });

    assert.equal(out.food_name, 'Pancit');
    assert.equal(out.message, 'Nice balanced meal.');
    assert.equal(out.estimated_minutes, 45);
    assert.equal(out.recommended_plan.id, 41);
    assert.equal(out.recommended_source, 'enrolled');
    assert.equal(out.has_enrolled_plans, true);
    assert.equal(out.has_any_plans, true);
  });

  it('degrades to plain text when the AI does not return JSON', async () => {
    gemini.suggestPlanForMeal = async () =>
      "I'm currently experiencing high demand. Please try again in a moment.";
    // The service destructures the function at import time, so reload it.
    const servicePath = require.resolve('../../src/services/foodLogs.service');
    delete require.cache[servicePath];
    const svc = require(servicePath);

    const out = await svc.suggestPlan(1, { food_name: 'Pancit', calories: 320 });
    assert.match(out.message, /high demand/i);
    assert.equal(out.recommended_plan.id, 41, 'falls back to an enrolled plan');
    assert.equal(out.reasoning, 'AI returned plain text.');
  });

  // Regression: the client-supplied day total was wrapped one array too deep, so
  // the destructure read `undefined` and the coach always saw 0 kcal so far.
  it('uses the client-supplied caloriesSoFar when it is valid', async () => {
    let seenSoFar;
    gemini.suggestPlanForMeal = async (meal, plans, dailyContext) => {
      seenSoFar = dailyContext.caloriesSoFar;
      return JSON.stringify({ message: 'ok', reasoning: 'ok', recommended_plan_id: 41, estimated_minutes: 30 });
    };
    // The service destructures the function at import time, so reload it.
    const servicePath = require.resolve('../../src/services/foodLogs.service');
    delete require.cache[servicePath];
    const svc = require(servicePath);

    await svc.suggestPlan(1, { food_name: 'Pancit', calories: 320, caloriesSoFar: 640 });
    assert.equal(seenSoFar, 640, 'client day total must reach the AI context, not fall back to 0');

    await svc.suggestPlan(1, { food_name: 'Pancit', calories: 320 });
    assert.equal(seenSoFar, 800, 'without a client value the DB sum is used');
  });
});
