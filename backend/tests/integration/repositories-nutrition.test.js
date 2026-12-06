// Nutrition feature (food diary, catalog, density cache, macro coach inputs) against the isolated *_test schema.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { assertTestEnvironment } = require('../jest/helpers/env-guard');
assertTestEnvironment();

const prisma = require('../../src/config/prisma');
const foodLogs = require('../../src/services/foodLogs.service');
const FoodCatalogRepo = require('../../src/repositories/FoodCatalogRepo');
const FoodNutritionCacheRepo = require('../../src/repositories/FoodNutritionCacheRepo');
const PlanRepo = require('../../src/repositories/PlanRepo');

let userId;
const stamp = Date.now();
const catalogName = `Repo Test Adobo ${stamp}`;

before(async () => {
  userId = (await prisma.users.create({ data: { name: 'Nutri', email: `repo-n-${stamp}@example.com`, password: 'x' } })).id;
  await prisma.food_catalog.create({
    data: { name: catalogName, serving_label: '1 cup', serving_grams: 150, calories: 300, protein: 25, carbs: 10, fat: 15, category: 'meat' },
  });
});

after(async () => {
  await prisma.food_catalog.deleteMany({ where: { name: { startsWith: 'Repo Test' } } });
  await prisma.food_nutrition_cache.deleteMany({ where: { name_normalized: { startsWith: 'repo test' } } });
  if (userId) await prisma.users.delete({ where: { id: userId } });
  await prisma.$disconnect();
  await require('../../src/config/db').end().catch(() => {});
});

describe('food diary (foodLogs.service + FoodLogRepo)', () => {
  it('saves, lists newest first with formatted time, totals today, deletes only own meals', async () => {
    const a = await foodLogs.saveFoodLog(userId, {
      food_name: '  Chicken adobo ', serving: '1 cup', grams: 150, meal_type: 'Lunch', calories: 420, protein: 30.04, carbs: 20, fat: 15,
      saturated_fat: 3.33, sugar: 2.25, sodium: 480.6, image_url: null,
    });
    const b = await foodLogs.saveFoodLog(userId, { food_name: 'Rice', calories: 200, protein: 4, carbs: 44, fat: 0.5, meal_type: 'not-a-slot' });
    assert.ok(a.insertId && b.insertId > a.insertId);

    const row = await prisma.food_logs.findUnique({ where: { id: a.insertId } });
    assert.equal(row.food_name, 'Chicken adobo');
    assert.equal(row.meal_type, 'Lunch');
    assert.equal(Number(row.saturated_fat), 3.3);
    assert.equal(Number(row.sugar), 2.3);
    assert.equal(row.sodium.toString(), '481');
    assert.equal((await prisma.food_logs.findUnique({ where: { id: b.insertId } })).meal_type, null);

    const page = await foodLogs.listFoodLogs(userId, 10, 0);
    assert.equal(page.total, 2);
    assert.deepEqual(page.records.map((r) => r.food_name), ['Rice', 'Chicken adobo']);
    assert.match(page.records[0].logged_at, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
    assert.equal(page.records[1].calories, 420);
    assert.equal((await foodLogs.listFoodLogs(userId, 1, 1)).records[0].food_name, 'Chicken adobo');

    const ctx = await foodLogs.getMealContext(userId);
    assert.equal(ctx.email, `repo-n-${stamp}@example.com`);
    assert.equal(Number(ctx.summary.calories), 620);
    assert.equal(Number(ctx.summary.protein), 34.04); // 30.04 + 4 (protein is stored unrounded, 2 dp)

    assert.equal(await foodLogs.deleteFoodLog(userId + 999999, a.insertId), false);
    assert.equal(await foodLogs.deleteFoodLog(userId, a.insertId), true);
    assert.equal((await foodLogs.listFoodLogs(userId, 10, 0)).total, 1);
  });

  it('getRemainingToday uses the active goal, and is null without one', async () => {
    assert.equal(await foodLogs.getRemainingToday(userId, { calories: 100, protein: 5 }), null);
    await prisma.fitness_goals.create({ data: { user_id: userId, goal_type: 'LOSE_WEIGHT', status: 'active', daily_kcal: 2000, protein_g: 100 } });
    const left = await foodLogs.getRemainingToday(userId, { calories: 500, protein: 40 });
    assert.equal(left.kcalLeft >= 1500, true);
    assert.equal(left.proteinLeft, 60);
    assert.equal(await foodLogs.activeGoalType(userId), 'LOSE_WEIGHT');
  });
});

describe('food catalog search', () => {
  it('ranks prefix matches first, honours category and limits', async () => {
    await prisma.food_catalog.create({ data: { name: `Repo Test Zebra ${stamp} adobo`, calories: 100, category: 'meat' } });
    const hits = await foodLogs.searchFoodCatalog(`Repo Test Adobo ${stamp}`, 5);
    assert.equal(hits[0].name, catalogName);
    assert.equal(hits[0].serving_grams, 150);
    assert.equal(hits[0].calories, 300);
    assert.equal(hits[0].protein, 25);
    assert.equal(hits[0].per100.calories, 200);

    const contains = await FoodCatalogRepo.search({ term: 'adobo', category: null, limit: 50 });
    assert.ok(contains.some((r) => r.name === catalogName));
    const byCategory = await FoodCatalogRepo.search({ term: '', category: 'meat', limit: 3 });
    assert.ok(byCategory.length > 0 && byCategory.length <= 3);
    assert.ok(byCategory.every((r) => r.category === 'meat'));
    assert.deepEqual(await foodLogs.searchFoodCatalog('a', 5), []);
  });

  it('stores photo lookups and reports image state', async () => {
    await FoodCatalogRepo.saveImage(catalogName, { url: 'https://img.example/x.jpg', credit: 'Pexels', link: 'https://pexels.com/x' });
    const row = (await FoodCatalogRepo.listImageState()).find((r) => r.name === catalogName);
    assert.equal(row.image_url, 'https://img.example/x.jpg');
    assert.ok(row.image_checked_at instanceof Date);
  });
});

describe('density cache + plans', () => {
  it('saves an estimate then bumps hit_count on repeat', async () => {
    const name = `repo test dish ${stamp}`;
    assert.equal(await FoodNutritionCacheRepo.findByName(name), null);
    await FoodNutritionCacheRepo.saveEstimate({ nameNormalized: name, displayName: 'Repo Test Dish', calories: 180, protein: 8.5, carbs: 20, fat: 6 });
    await FoodNutritionCacheRepo.saveEstimate({ nameNormalized: name, displayName: 'Repo Test Dish', calories: 190, protein: 9, carbs: 20, fat: 6 });
    const hit = await FoodNutritionCacheRepo.findByName(name);
    assert.equal(hit.calories, 190);
    assert.equal(hit.protein, '9');
    assert.equal(hit.source, 'ai');
    assert.equal((await prisma.food_nutrition_cache.findUnique({ where: { name_normalized: name } })).hit_count, 2);
  });

  it('lists templates + own plans with is_enrolled 0/1', async () => {
    const title = `Repo Test Plan ${stamp}`;
    const mine = await prisma.plans.create({ data: { name: title, title, owner_user_id: userId, is_template: false } });
    const other = await prisma.users.create({ data: { name: 'O', email: `repo-n2-${stamp}@example.com`, password: 'x' } });
    const theirs = await prisma.plans.create({ data: { name: `${title} B`, title: `${title} B`, owner_user_id: other.id, is_template: false } });
    try {
      await prisma.user_plans.create({ data: { user_id: userId, plan_id: mine.id } });
      const list = await PlanRepo.listVisibleWithEnrollment(userId);
      const own = list.find((p) => p.id === mine.id);
      assert.equal(own.is_enrolled, 1);
      assert.equal(own.price, '0');
      assert.ok(!list.some((p) => p.id === theirs.id), "someone else's personal plan is hidden");
      assert.ok(list.every((p, i) => i === 0 || list[i - 1].id < p.id), 'ordered by id');
      assert.ok(list.filter((p) => p.owner_user_id === null).every((p) => p.is_enrolled === 0));
    } finally {
      await prisma.plans.deleteMany({ where: { id: { in: [mine.id, theirs.id] } } });
      await prisma.users.delete({ where: { id: other.id } });
    }
  });
});
