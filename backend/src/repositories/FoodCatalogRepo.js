// food_catalog — seeded reference foods (autocomplete + cached photos).
const { Prisma, client, query, compat } = require('./_helpers');

/**
 * Autocomplete: names containing `term` (when given) and/or in `category`,
 * prefix matches first, then alphabetical. Raw because of the
 * `name LIKE prefix DESC` ranking.
 * @param {{term:string, category:string|null, limit:number}} q term may be '' when only a category is given
 */
async function search({ term, category, limit }, tx) {
  const conditions = [];
  if (term.length >= 2) conditions.push(Prisma.sql`name LIKE ${`%${term}%`}`);
  if (category) conditions.push(Prisma.sql`category = ${category}`);
  const where = conditions.length ? Prisma.join(conditions, ' AND ') : Prisma.sql`1=1`;
  return query(tx, Prisma.sql`
    SELECT name, serving_label, serving_grams, calories, protein, carbs, fat, sugar, sodium,
           category, prep_method, description, image_url, image_credit, image_link, image_checked_at
      FROM food_catalog WHERE ${where}
     ORDER BY name LIKE ${`${term}%`} DESC, name LIMIT ${limit}`);
}

/** Every catalog row's image state, oldest id first (used by the photo filler). */
async function listImageState(tx) {
  const rows = await client(tx).food_catalog.findMany({
    select: { name: true, image_url: true, image_checked_at: true }, orderBy: { id: 'asc' },
  });
  return rows.map((r) => compat(r));
}

/** Remember the photo lookup result (null fields = looked up, none found). */
async function saveImage(name, { url, credit, link }, tx) {
  await client(tx).food_catalog.updateMany({
    where: { name },
    data: { image_url: url, image_credit: credit, image_link: link, image_checked_at: new Date() },
  });
}

module.exports = { search, listImageState, saveImage };
