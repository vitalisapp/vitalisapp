// reminder_log — one row per (user, kind, channel, day) that has been sent.
// The unique key doubles as an at-most-once claim for the scheduler.
const { Prisma, client, query, toDateOnly, isUniqueViolation } = require('./_helpers');

/**
 * Rows of the last 30 days (relative to `today`, 'YYYY-MM-DD'), newest first.
 * Raw because the day arithmetic (DATEDIFF / DATE_SUB) must follow MySQL dates.
 * @returns {Promise<{kind:string, channel:string, d:string, variant:number|null, days_ago:number}[]>}
 */
async function listLast30Days(userId, today, tx) {
  return query(tx, Prisma.sql`
    SELECT kind, channel, DATE_FORMAT(sent_on, '%Y-%m-%d') AS d, variant, DATEDIFF(${today}, sent_on) AS days_ago
      FROM reminder_log
     WHERE user_id = ${userId} AND sent_on >= DATE_SUB(${today}, INTERVAL 30 DAY)
     ORDER BY sent_on DESC, id DESC`);
}

/** Try to claim the slot. Returns false when it was already taken (duplicate key). */
async function claim({ userId, kind, channel, day, variant }, tx) {
  try {
    await client(tx).reminder_log.create({
      data: { user_id: userId, kind, channel, sent_on: toDateOnly(day), variant },
    });
    return true;
  } catch (e) {
    if (isUniqueViolation(e)) return false;
    throw e;
  }
}

async function release({ userId, kind, channel, day }, tx) {
  await client(tx).reminder_log.deleteMany({
    where: { user_id: userId, kind, channel, sent_on: toDateOnly(day) },
  });
}

module.exports = { listLast30Days, claim, release };
