// daily_stats — one row per (user_id, stat_date), accumulated through upserts.
const { Prisma, client, query, toDateOnly, dbToday } = require('./_helpers');

/**
 * Add to today's counters, creating the row on first write.
 * `day` is 'YYYY-MM-DD'; null falls back to the DB server's CURDATE().
 */
async function addToDay(userId, day, { calories, steps, minutes }, tx) {
  const statDate = toDateOnly(day || (await dbToday(tx)));
  await client(tx).daily_stats.upsert({
    where: { user_id_stat_date: { user_id: userId, stat_date: statDate } },
    create: {
      user_id: userId,
      stat_date: statDate,
      calories_burned: calories,
      steps,
      workout_duration_mins: minutes,
    },
    update: {
      calories_burned: { increment: calories },
      steps: { increment: steps },
      workout_duration_mins: { increment: minutes },
    },
  });
}

/** Counters for the DB server's current day, or null when nothing logged yet. */
async function findForToday(userId, tx) {
  return client(tx).daily_stats.findUnique({
    where: { user_id_stat_date: { user_id: userId, stat_date: toDateOnly(await dbToday(tx)) } },
    select: { calories_burned: true, steps: true, workout_duration_mins: true },
  });
}

/** Manually logged burn per day in [from, to): [{ d: 'YYYY-MM-DD', kcal }]. */
async function listBurnBetween(userId, from, to, tx) {
  return query(tx, Prisma.sql`
    SELECT DATE_FORMAT(stat_date, '%Y-%m-%d') AS d, COALESCE(calories_burned, 0) AS kcal
      FROM daily_stats WHERE user_id = ${userId} AND stat_date >= ${from} AND stat_date < ${to}`);
}

module.exports = { addToDay, findForToday, listBurnBetween };
