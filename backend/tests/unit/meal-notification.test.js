// Saving a meal (scanned or typed) notifies once: this meal's macros + what is
// left today, on the same basis as the Meal Tracker (effective goal + credited
// exercise burn). It goes through the shared notifier tagged 'meal' (plays the sound).
const { describe, it, before, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const src = (...p) => path.join(__dirname, '..', '..', 'src', ...p);
const stub = (rel, exports) => {
  const id = require.resolve(src(rel));
  require.cache[id] = { id, filename: id, loaded: true, exports };
};

const sent = [];
const scenario = { goal: { daily_kcal: 2161, protein_g: 140, carbs_g: 200, fat_g: 60 }, overrides: [], credited: 101, burnFails: false };
const today = { calories: 810, protein: 54, carbs: 100, fat: 40, saturated_fat: 0, trans_fat: 0, polyunsaturated_fat: 0, monounsaturated_fat: 0 };

const fakeDb = { execute: async () => [[]], query: async () => [[]] }; // nothing should reach the raw pool any more

// The service reaches the DB only through repositories.
const foodLogRepo = require(path.join(__dirname, '..', '..', 'src', 'repositories', 'FoodLogRepo'));
const userRepo = require(path.join(__dirname, '..', '..', 'src', 'repositories', 'UserRepo'));
const goalRepo = require(path.join(__dirname, '..', '..', 'src', 'repositories', 'FitnessGoalRepo'));
const prisma = require(path.join(__dirname, '..', '..', 'src', 'config', 'prisma'));
foodLogRepo.insert = async () => ({ id: 9 });
foodLogRepo.sumToday = async () => today;
userRepo.findEmailById = async () => null; // no summary email in this test
goalRepo.findActiveTargets = async () => scenario.goal;
prisma.$queryRaw = async () => [{ today: '2026-11-29' }]; // dbToday()

let controller; let service; let tasks;
before(() => {
  stub(path.join('config', 'db'), fakeDb);
  // Overrides are read through the repository (not config/db).
  stub(path.join('repositories', 'UserNutrientGoalRepo'), { listActivePlanTargets: async () => scenario.overrides });
  stub(path.join('controllers', 'notification.controller'), {
    notifyUser: async (userId, n) => { sent.push({ userId, ...n }); return true; },
  });
  stub(path.join('services', 'energy.service'), {
    getBurnForDay: async () => { if (scenario.burnFails) throw new Error('burn unavailable'); return { credited: scenario.credited }; },
  });
  controller = require(src('controllers', 'foodLogs.controller'));
  service = require(src('services', 'foodLogs.service'));
  tasks = require(src('utils', 'taskNotifications'));
});
beforeEach(() => {
  sent.length = 0;
  scenario.goal = { daily_kcal: 2161, protein_g: 140, carbs_g: 200, fat_g: 60 };
  scenario.overrides = [];
  scenario.credited = 101;
  scenario.burnFails = false;
});

const settle = () => new Promise((r) => setImmediate(r));
function res() { return { statusCode: 200, body: null, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } }; }
const save = async (body) => {
  const r = res();
  let err = null;
  await controller.postUserId({ params: { userId: '5' }, body, file: undefined }, r, (e) => { err = e; });
  await settle();
  return { r, err };
};
const adobo = { food_name: 'Chicken adobo', calories: 420, protein: 30, carbs: 20, fat: 15 };
const adoboMeal = { name: 'Chicken adobo', calories: 420, protein: 30, carbs: 20, fat: 15 }; // builder input (name, not food_name)

describe('mealMessage + remainingToday (pure)', () => {
  it('shows this meal and what is left, including credited exercise burn', () => {
    const left = tasks.remainingToday({ goal: scenario.goal, summary: today, creditedKcal: 101 });
    assert.deepEqual(left, { kcalLeft: 1452, proteinLeft: 86 });
    assert.equal(
      tasks.mealMessage(adoboMeal, left),
      'Chicken adobo logged: 420 kcal | P 30 g | C 20 g | F 15 g. Left today: 1,452 kcal, 86 g protein.',
    );
  });

  it('matches the Meal Tracker: without the credit the old 1,351 appears, with it 1,452', () => {
    assert.equal(tasks.remainingToday({ goal: scenario.goal, summary: today, creditedKcal: 0 }).kcalLeft, 1351);
    assert.equal(tasks.remainingToday({ goal: scenario.goal, summary: today, creditedKcal: 101 }).kcalLeft, 1452);
  });

  it('says when the day is over target instead of a negative number', () => {
    const left = tasks.remainingToday({ goal: { daily_kcal: 1800 }, summary: { calories: 2000, protein: 0 } });
    assert.match(tasks.mealMessage(adoboMeal, left), /Over today's target by 200 kcal\.$/);
  });

  it('omits protein when there is no protein target, and everything when there is no calorie target', () => {
    const noProtein = tasks.remainingToday({ goal: { daily_kcal: 2000 }, summary: { calories: 500 } });
    assert.equal(noProtein.proteinLeft, null);
    assert.match(tasks.mealMessage(adoboMeal, noProtein), /Left today: 1,500 kcal\.$/);
    assert.equal(tasks.remainingToday({ goal: { daily_kcal: null }, summary: today }), null);
    assert.equal(tasks.remainingToday({}), null);
    assert.equal(tasks.mealMessage(adoboMeal, null), 'Chicken adobo logged: 420 kcal | P 30 g | C 20 g | F 15 g.');
  });

  it('protein left never goes negative; junk input never throws; long names are trimmed', () => {
    assert.equal(tasks.remainingToday({ goal: { daily_kcal: 2000, protein_g: 50 }, summary: { calories: 0, protein: 90 } }).proteinLeft, 0);
    assert.equal(tasks.mealMessage({}, null), 'Meal logged: 0 kcal | P 0 g | C 0 g | F 0 g.');
    assert.ok(tasks.mealMessage({ name: 'x'.repeat(200), calories: 'abc' }, null).length < 120);
  });
});

describe('saving a meal notifies exactly once', () => {
  it('one NUTRITION notification, audible (source meal), with the real numbers', async () => {
    const { r, err } = await save(adobo);
    assert.equal(err, null);
    assert.deepEqual(r.body, { message: 'Food log saved', id: 9 });
    assert.equal(sent.length, 1);
    assert.equal(sent[0].userId, '5');
    assert.equal(sent[0].category, 'NUTRITION');
    assert.equal(sent[0].source, 'meal', 'meal notification is not a silent self-logged source');
    assert.equal(sent[0].type, 'success');
    assert.equal(sent[0].message, 'Chicken adobo logged: 420 kcal | P 30 g | C 20 g | F 15 g. Left today: 1,452 kcal, 86 g protein.');
  });

  it('a saved override beats the plan value (140 g plan protein vs 120 g override)', async () => {
    scenario.overrides = [{ nutrient: 'PROTEIN', target_value: 120 }, { nutrient: 'CALORIES', target_value: 2000 }];
    await save(adobo);
    assert.match(sent[0].message, /Left today: 1,291 kcal, 66 g protein\.$/); // 2000 + 101 − 810, 120 − 54
  });

  it('works for a scan item that arrives with string numbers', async () => {
    await save({ food_name: 'Sinigang', calories: '350', protein: '22', carbs: '30', fat: '10' });
    assert.match(sent[0].message, /^Sinigang logged: 350 kcal \| P 22 g \| C 30 g \| F 10 g\./);
  });

  it('no active goal: still notifies, without the "left today" part', async () => {
    scenario.goal = null;
    await save(adobo);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].message, 'Chicken adobo logged: 420 kcal | P 30 g | C 20 g | F 15 g.');
  });

  it('burn lookup failing never blocks the save or the notification (credit treated as 0)', async () => {
    scenario.burnFails = true;
    const { r } = await save(adobo);
    assert.equal(r.body.id, 9);
    assert.match(sent[0].message, /Left today: 1,351 kcal/);
  });

  it('an invalid meal sends no notification', async () => {
    const { r } = await save({ food_name: '   ' });
    assert.equal(r.statusCode, 400);
    assert.equal(sent.length, 0);
  });

  it('getRemainingToday is fail-soft', async () => {
    const original = goalRepo.findActiveTargets;
    goalRepo.findActiveTargets = async () => { throw new Error('db down'); };
    try {
      assert.equal(await service.getRemainingToday(5, today), null);
    } finally {
      goalRepo.findActiveTargets = original;
    }
  });
});
