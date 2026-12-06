// food_nutrition_cache — AI-estimated per-100 g nutrition, reused for repeat dishes.
const { client, compat } = require('./_helpers');

/** @returns {Promise<{display_name:string, calories:number, protein:string, carbs:string, fat:string, source:string}|null>} */
async function findByName(nameNormalized, tx) {
  return compat(await client(tx).food_nutrition_cache.findUnique({
    where: { name_normalized: nameNormalized },
    select: { display_name: true, calories: true, protein: true, carbs: true, fat: true, source: true },
  }));
}

/** Store an estimate; an existing entry is refreshed and its hit_count bumped. */
async function saveEstimate({ nameNormalized, displayName, calories, protein, carbs, fat }, tx) {
  await client(tx).food_nutrition_cache.upsert({
    where: { name_normalized: nameNormalized },
    create: { name_normalized: nameNormalized, display_name: displayName, calories, protein, carbs, fat, source: 'ai' },
    update: { display_name: displayName, calories, protein, carbs, fat, hit_count: { increment: 1 } },
  });
}

module.exports = { findByName, saveEstimate };
