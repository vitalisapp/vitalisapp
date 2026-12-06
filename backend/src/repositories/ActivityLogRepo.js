// activity_logs — GPS / manual runs and walks.
const { Prisma, client, query, compat, toDateOnly, fromDateOnly, dbToday } = require('./_helpers');

/**
 * Rows that count toward the day range [from, to) ('YYYY-MM-DD'): by the
 * client's local_date when stored, else by created_at. `d` is the day key.
 * @returns {Promise<{d:string, duration:number|null, distance:string|null, calories:number|null}[]>}
 */
async function listBurnRows(userId, from, to, tx) {
  return query(tx, Prisma.sql`
    SELECT DATE_FORMAT(COALESCE(a.local_date, DATE(a.created_at)), '%Y-%m-%d') AS d, a.duration, a.distance, a.calories
      FROM activity_logs a
     WHERE a.user_id = ${userId} AND (
             (a.local_date IS NOT NULL AND a.local_date >= ${from} AND a.local_date < ${to})
             OR (a.local_date IS NULL AND a.created_at >= ${from} AND a.created_at < ${to})
           )`);
}

// mysql2 gave is_gps as 0/1 and local_date as 'YYYY-MM-DD'; keep that wire shape.
const shape = (row) => {
  if (!row) return row;
  const out = compat(row);
  if ('is_gps' in out) out.is_gps = out.is_gps ? 1 : 0;
  if ('local_date' in out) out.local_date = fromDateOnly(row.local_date);
  return out;
};

const DETAIL = {
  id: true, user_id: true, duration: true, distance: true, pace: true, calories: true, is_gps: true,
  route: true, created_at: true, calories_source: true, local_date: true,
};

/** Insert a run; local_date defaults to the DB's today. Returns { id }. */
async function insert({ userId, duration, distance, pace, calories, isGps, route, source, localDate }, tx) {
  const row = await client(tx).activity_logs.create({
    data: {
      user_id: userId, duration, distance, pace, calories, is_gps: Boolean(isGps), route,
      calories_source: source, local_date: toDateOnly(localDate || (await dbToday(tx))),
    },
    select: { id: true },
  });
  return { id: row.id };
}

/** { id, duration, distance } of one of the user's runs, or null. */
async function findOwnedBasic(id, userId, tx) {
  return compat(await client(tx).activity_logs.findFirst({ where: { id, user_id: userId }, select: { id: true, duration: true, distance: true } }));
}

async function updateOwned(id, userId, { duration, distance, pace, calories, source }, tx) {
  await client(tx).activity_logs.updateMany({
    where: { id, user_id: userId }, data: { duration, distance, pace, calories, calories_source: source },
  });
}

/** Totals + averages for a user's runs. */
async function aggregateForUser(userId, tx) {
  const a = await client(tx).activity_logs.aggregate({
    where: { user_id: userId },
    _count: { _all: true },
    _sum: { distance: true, calories: true, duration: true },
    _avg: { distance: true },
  });
  return {
    totalActivities: a._count._all,
    totalDistance: String(a._sum.distance ?? 0),
    storedCalories: Number(a._sum.calories) || 0,
    totalDuration: Number(a._sum.duration) || 0,
    avgDistance: Number(a._avg.distance) || 0,
  };
}

/** Runs whose stored calories are 0/NULL (kcal must be estimated). */
async function listWithoutCalories(userId, tx) {
  const rows = await client(tx).activity_logs.findMany({
    where: { user_id: userId, OR: [{ calories: null }, { calories: 0 }] }, select: { duration: true, distance: true },
  });
  return rows.map((x) => compat(x));
}

/** Longest run: { distance, date } or null. */
async function findBest(userId, tx) {
  const row = await client(tx).activity_logs.findFirst({
    where: { user_id: userId }, orderBy: { distance: 'desc' }, select: { distance: true, created_at: true },
  });
  return row ? { distance: compat(row).distance, date: row.created_at } : null;
}

async function findOwnedDetail(id, userId, tx) {
  return shape(await client(tx).activity_logs.findFirst({ where: { id, user_id: userId }, select: DETAIL }));
}

/** Any user's run by id (for kudos). */
async function findById(id, tx) {
  return shape(await client(tx).activity_logs.findUnique({ where: { id }, select: DETAIL }));
}

/** Latest runs with kudos totals, newest first. */
async function listWithKudosCounts(userId, limit, tx) {
  const rows = await client(tx).activity_logs.findMany({
    where: { user_id: userId },
    select: { ...DETAIL, user_id: false, _count: { select: { activity_kudos: true } } },
    orderBy: { created_at: 'desc' },
    take: limit,
  });
  return rows.map(({ _count, ...row }) => ({ ...shape(row), kudos_count: _count.activity_kudos }));
}

async function deleteOwned(id, userId, tx) {
  const res = await client(tx).activity_logs.deleteMany({ where: { id, user_id: userId } });
  return res.count > 0;
}

module.exports = {
  listBurnRows, insert, findOwnedBasic, updateOwned, aggregateForUser, listWithoutCalories, findBest,
  findOwnedDetail, findById, listWithKudosCounts, deleteOwned,
};
