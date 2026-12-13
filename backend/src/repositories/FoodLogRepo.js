// food_logs — one row per logged food item.
// Day filters use MySQL DATE() on the stored timestamp, exactly as the app
// always has, so "a day" means the stored calendar date (no timezone shifting).
const { Prisma, client, query } = require('./_helpers');

/** Number of food entries logged on `day` ('YYYY-MM-DD'). */
async function countOnDay(userId, day, tx) {
  const [r] = await query(tx, Prisma.sql`SELECT COUNT(*) AS n FROM food_logs WHERE user_id = ${userId} AND DATE(logged_at) = ${day}`);
  return r.n;
}

/** Distinct calendar days (Date values) with a food entry after `today - days`. */
async function distinctDaysAfter(userId, today, days, tx) {
  const rows = await query(tx, Prisma.sql`
    SELECT DISTINCT DATE_FORMAT(logged_at, '%Y-%m-%d') AS d FROM food_logs
     WHERE user_id = ${userId} AND DATE(logged_at) > DATE_SUB(${today}, INTERVAL ${days} DAY)`);
  return rows.map((r) => r.d);
}

/** Most recent logged_at as 'YYYY-MM-DD', or null. */
async function latestDay(userId, tx) {
  const [r] = await query(tx, Prisma.sql`SELECT DATE_FORMAT(MAX(logged_at), '%Y-%m-%d') AS d FROM food_logs WHERE user_id = ${userId}`);
  return r?.d || null;
}

// ── Meal diary ─────────────────────────────────────────────────────────────
/**
 * Insert one meal stamped now. `sugar` / `sodium` may be null.
 * @returns {Promise<{id:number}>}
 */
async function insert(m, tx) {
  const row = await client(tx).food_logs.create({
    data: {
      user_id: m.userId, food_name: m.foodName, serving: m.serving, grams: m.grams, meal_type: m.mealType,
      calories: m.calories, protein: m.protein, carbs: m.carbs, fat: m.fat, sugar: m.sugar, sodium: m.sodium,
      saturated_fat: m.saturatedFat, trans_fat: m.transFat, polyunsaturated_fat: m.polyunsaturatedFat,
      monounsaturated_fat: m.monounsaturatedFat, image_url: m.imageUrl, logged_at: new Date(),
      // Meal Review & Adjustment — nullable for legacy rows / old clients.
      meal_id: m.mealId ?? null,
      cooking_method: m.cookingMethod ?? null,
      oil_type: m.oilType ?? null,
      oil_grams: m.oilGrams ?? null,
      oil_included: Boolean(m.oilIncluded),
      estimate_source: m.estimateSource ?? null,
      manual_override: Boolean(m.manualOverride),
      // Prisma rejects a plain null for a Json column; DbNull writes SQL NULL.
      original_ai: m.originalAi ?? Prisma.DbNull,
      reference_source: m.referenceSource ?? null,
    },
    select: { id: true },
  });
  return { id: row.id };
}

/** One item the user owns, full row (edit flow). */
async function findOwned(id, userId, tx) {
  return client(tx).food_logs.findFirst({ where: { id, user_id: userId } });
}

/** Update one item the user owns. Returns whether a row was changed. */
async function updateOwned(id, userId, m, tx) {
  const data = {
    food_name: m.foodName,
    serving: m.serving,
    grams: m.grams,
    meal_type: m.mealType,
    calories: m.calories,
    protein: m.protein,
    carbs: m.carbs,
    fat: m.fat,
    sugar: m.sugar,
    sodium: m.sodium,
    saturated_fat: m.saturatedFat,
    trans_fat: m.transFat,
    polyunsaturated_fat: m.polyunsaturatedFat,
    monounsaturated_fat: m.monounsaturatedFat,
    cooking_method: m.cookingMethod ?? null,
    oil_type: m.oilType ?? null,
    oil_grams: m.oilGrams ?? null,
    oil_included: Boolean(m.oilIncluded),
    estimate_source: m.estimateSource ?? null,
    manual_override: Boolean(m.manualOverride),
    // undefined = leave as is; null → DbNull (Prisma rejects a plain null for Json).
    original_ai: m.originalAi === undefined ? undefined : (m.originalAi ?? Prisma.DbNull),
    reference_source: m.referenceSource ?? null,
  };
  for (const k of Object.keys(data)) if (data[k] === undefined) delete data[k];
  const { count } = await client(tx).food_logs.updateMany({ where: { id, user_id: userId }, data });
  return count > 0;
}

/** One page of the diary, newest first; logged_at is formatted 'YYYY-MM-DD HH:MM'. */
async function listPage(userId, limit, offset, tx) {
  return query(tx, Prisma.sql`
    SELECT id, food_name, serving, grams, meal_type, calories, protein, carbs, fat, sugar, sodium,
           saturated_fat, trans_fat, polyunsaturated_fat, monounsaturated_fat, image_url,
           meal_id, cooking_method, oil_type, oil_grams, oil_included, estimate_source, manual_override,
           DATE_FORMAT(logged_at, '%Y-%m-%d %H:%i') AS logged_at
      FROM food_logs WHERE user_id = ${userId} ORDER BY logged_at DESC, id DESC LIMIT ${limit} OFFSET ${offset}`);
}

async function countForUser(userId, tx) {
  return client(tx).food_logs.count({ where: { user_id: userId } });
}

/** Delete one of the user's own meals. Returns whether a row was removed. */
async function deleteOwned(id, userId, tx) {
  const { count } = await client(tx).food_logs.deleteMany({ where: { id, user_id: userId } });
  return count > 0;
}

/** Macro totals for the DB server's current day (strings, like DECIMAL sums always were). */
async function sumToday(userId, tx) {
  const [r] = await query(tx, Prisma.sql`
    SELECT COALESCE(SUM(calories), 0) AS calories, COALESCE(SUM(protein), 0) AS protein,
           COALESCE(SUM(carbs), 0) AS carbs, COALESCE(SUM(fat), 0) AS fat,
           COALESCE(SUM(saturated_fat), 0) AS saturated_fat, COALESCE(SUM(trans_fat), 0) AS trans_fat,
           COALESCE(SUM(polyunsaturated_fat), 0) AS polyunsaturated_fat,
           COALESCE(SUM(monounsaturated_fat), 0) AS monounsaturated_fat
      FROM food_logs
     WHERE user_id = ${userId} AND logged_at >= CURDATE() AND logged_at < CURDATE() + INTERVAL 1 DAY`);
  return r;
}

/** Calories eaten on the DB server's current day. */
async function caloriesToday(userId, tx) {
  const [r] = await query(tx, Prisma.sql`
    SELECT COALESCE(SUM(calories), 0) AS caloriesSoFar FROM food_logs
     WHERE user_id = ${userId} AND logged_at >= CURDATE() AND logged_at < CURDATE() + INTERVAL 1 DAY`);
  return Number(r.caloriesSoFar) || 0;
}

/** Distinct 'YYYY-MM-DD' days with a meal in the last `days` days by the DB clock. */
async function loggedDaysInLastDays(userId, days, tx) {
  const rows = await query(tx, Prisma.sql`
    SELECT DISTINCT DATE_FORMAT(logged_at, '%Y-%m-%d') AS d FROM food_logs
     WHERE user_id = ${userId} AND logged_at >= DATE_SUB(CURDATE(), INTERVAL ${days} DAY)`);
  return rows.map((r) => r.d);
}

module.exports = {
  loggedDaysInLastDays, countOnDay, distinctDaysAfter, latestDay, insert, findOwned, updateOwned, listPage, countForUser, deleteOwned, sumToday, caloriesToday,
};
