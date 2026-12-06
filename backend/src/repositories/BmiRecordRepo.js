// bmi_records — weigh-ins (weight, height, BMI).
const { Prisma, client, query } = require('./_helpers');

/** Number of weigh-ins recorded on `day` ('YYYY-MM-DD'). */
async function countOnDay(userId, day, tx) {
  const [r] = await query(tx, Prisma.sql`SELECT COUNT(*) AS n FROM bmi_records WHERE user_id = ${userId} AND DATE(recorded_at) = ${day}`);
  return r.n;
}

/** Positive weights (kg, as strings) recorded after `today - days`, oldest first. */
async function weightsAfter(userId, today, days, tx) {
  const rows = await query(tx, Prisma.sql`
    SELECT weight_kg FROM bmi_records
     WHERE user_id = ${userId} AND weight_kg > 0 AND DATE(recorded_at) > DATE_SUB(${today}, INTERVAL ${days} DAY)
     ORDER BY recorded_at ASC`);
  return rows.map((r) => r.weight_kg);
}

/** Newest recorded weight (kg), or null when never weighed. */
async function latestWeightKg(userId, tx) {
  const row = await client(tx).bmi_records.findFirst({
    where: { user_id: userId }, orderBy: { recorded_at: 'desc' }, select: { weight_kg: true },
  });
  return row?.weight_kg == null ? null : Number(row.weight_kg);
}

/** Weight of the weigh-in before a new one (newest row with a weight), or null. */
async function findPreviousWeightKg(userId, tx) {
  const row = await client(tx).bmi_records.findFirst({
    where: { user_id: userId, weight_kg: { not: null } },
    orderBy: [{ recorded_at: 'desc' }, { id: 'desc' }],
    select: { weight_kg: true },
  });
  return row ? Number(row.weight_kg) : null;
}

/** Store a weigh-in stamped now. Returns { id }. */
async function insert({ userId, weightKg, heightCm, bmi, category }, tx) {
  const row = await client(tx).bmi_records.create({
    data: { user_id: userId, weight_kg: weightKg, height_cm: heightCm, bmi, bmi_category: category, recorded_at: new Date() },
    select: { id: true },
  });
  return { id: row.id };
}

/** One page of records, newest first; recorded_at is formatted 'YYYY-MM-DD HH:MM'. */
async function listPage(userId, limit, offset, tx) {
  return query(tx, Prisma.sql`
    SELECT id, weight_kg, height_cm, bmi, bmi_category, DATE_FORMAT(recorded_at, '%Y-%m-%d %H:%i') AS recorded_at
      FROM bmi_records WHERE user_id = ${userId}
     ORDER BY recorded_at DESC, id DESC LIMIT ${limit} OFFSET ${offset}`);
}

async function countForUser(userId, tx) {
  return client(tx).bmi_records.count({ where: { user_id: userId } });
}

/** Up to 5000 readings, oldest first, with recorded_on as 'YYYY-MM-DD' (for the yearly summary). */
async function listForYearlySummary(userId, tx) {
  return query(tx, Prisma.sql`
    SELECT bmi, weight_kg, DATE_FORMAT(recorded_at, '%Y-%m-%d') AS recorded_on
      FROM bmi_records WHERE user_id = ${userId}
     ORDER BY recorded_at ASC, id ASC LIMIT 5000`);
}

/** Newest positive weight (kg) or null. */
async function findLatestPositiveWeightKg(userId, tx) {
  const row = await client(tx).bmi_records.findFirst({
    where: { user_id: userId, weight_kg: { gt: 0 } }, orderBy: [{ recorded_at: 'desc' }, { id: 'desc' }], select: { weight_kg: true },
  });
  return row ? Number(row.weight_kg) : null;
}

module.exports = {
  findLatestPositiveWeightKg, countOnDay, weightsAfter, latestWeightKg, findPreviousWeightKg, insert, listPage, countForUser, listForYearlySummary,
};
