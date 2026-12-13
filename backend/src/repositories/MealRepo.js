// meals + meal_item_extras — the review step's parent meal and the extra
// ingredients folded into each item. Food items themselves stay in food_logs
// (same columns as before) so every existing diary/stats query is untouched.
const { Prisma, client } = require('./_helpers');

const EXTRA_FIELDS = ['name', 'quantity', 'unit', 'grams', 'calories', 'protein', 'carbs', 'fat', 'sugar', 'sodium', 'source'];

/** Create the parent meal row. Returns its id. */
async function createMeal(m, tx) {
  const row = await client(tx).meals.create({
    data: {
      user_id: m.userId,
      meal_type: m.mealType || null,
      entry_method: m.entryMethod === 'photo' ? 'photo' : 'manual',
      image_url: m.imageUrl || null,
      // Prisma rejects a plain null for a Json column; DbNull writes SQL NULL.
      ai_original: m.aiOriginal ?? Prisma.DbNull,
      logged_at: m.loggedAt || new Date(),
    },
    select: { id: true },
  });
  return row.id;
}

async function findOwned(id, userId, tx) {
  return client(tx).meals.findFirst({ where: { id, user_id: userId } });
}

/** Update a meal the user owns. Returns whether a row was changed. */
async function updateOwned(id, userId, data, tx) {
  const patch = {};
  if (data.mealType !== undefined) patch.meal_type = data.mealType || null;
  if (data.imageUrl !== undefined) patch.image_url = data.imageUrl || null;
  if (!Object.keys(patch).length) return false;
  const { count } = await client(tx).meals.updateMany({ where: { id, user_id: userId }, data: patch });
  return count > 0;
}

/** Remove a meal whose last item was deleted (cascade would do it the other way). */
async function deleteIfEmpty(mealId, tx) {
  const left = await client(tx).food_logs.count({ where: { meal_id: mealId } });
  if (left === 0) await client(tx).meals.deleteMany({ where: { id: mealId } });
}

/** Bulk-insert the extras of one item. Already-computed nutrients are stored. */
async function insertExtras(foodLogId, extras, tx) {
  if (!Array.isArray(extras) || extras.length === 0) return;
  await client(tx).meal_item_extras.createMany({
    data: extras.slice(0, 20).map((e) => {
      const row = { food_log_id: foodLogId };
      for (const k of EXTRA_FIELDS) row[k] = e[k] === undefined ? null : e[k];
      if (row.name == null) row.name = 'Ingredient';
      if (row.calories == null) row.calories = 0;
      return row;
    }),
  });
}

/** Replace all extras of an item (edit flow). */
async function replaceExtras(foodLogId, extras, tx) {
  await client(tx).meal_item_extras.deleteMany({ where: { food_log_id: foodLogId } });
  await insertExtras(foodLogId, extras, tx);
}

async function listExtrasFor(foodLogIds, tx) {
  const ids = (foodLogIds || []).filter((n) => Number.isInteger(Number(n)));
  if (ids.length === 0) return [];
  return client(tx).meal_item_extras.findMany({
    where: { food_log_id: { in: ids.map(Number) } },
    orderBy: { id: 'asc' },
  });
}

module.exports = { createMeal, findOwned, updateOwned, deleteIfEmpty, insertExtras, replaceExtras, listExtrasFor };
