// workout_logs — one row per workout session.
// Day filters use MySQL DATE() on the stored timestamp (see FoodLogRepo).
const { Prisma, client, query, exec, compat } = require('./_helpers');

/** Last 50 workouts for the history screen, newest start first. */
async function listRecentForUser(userId, limit = 50, tx) {
  return client(tx).workout_logs.findMany({
    where: { user_id: userId },
    select: {
      id: true, workout_type: true, status: true, rep_count: true,
      start_time: true, end_time: true, duration_seconds: true, created_at: true,
    },
    orderBy: { start_time: 'desc' },
    take: limit,
  });
}

/** Workouts started on `day` ('YYYY-MM-DD'), cancelled ones excluded. */
async function countOnDay(userId, day, tx) {
  const [r] = await query(tx, Prisma.sql`
    SELECT COUNT(*) AS n FROM workout_logs WHERE user_id = ${userId} AND DATE(start_time) = ${day} AND status <> 'cancelled'`);
  return r.n;
}

/** Days between `today` and the last completed workout, or null when none. */
async function daysSinceLastCompleted(userId, today, tx) {
  const [r] = await query(tx, Prisma.sql`
    SELECT DATEDIFF(${today}, MAX(DATE(start_time))) AS n FROM workout_logs WHERE user_id = ${userId} AND status = 'completed'`);
  return r.n == null ? null : Number(r.n);
}

/** Distinct days with a completed workout in the 7 days up to and including `today`. */
async function completedDayCountLast7(userId, today, tx) {
  const [r] = await query(tx, Prisma.sql`
    SELECT COUNT(DISTINCT DATE(start_time)) AS n FROM workout_logs
     WHERE user_id = ${userId} AND status = 'completed' AND DATE(start_time) > DATE_SUB(${today}, INTERVAL 7 DAY)`);
  return Number(r.n) || 0;
}

/** Distinct 'YYYY-MM-DD' days with a completed workout in the last `days` days, newest first. */
async function completedDaysSince(userId, today, days, tx) {
  const rows = await query(tx, Prisma.sql`
    SELECT DISTINCT DATE_FORMAT(start_time, '%Y-%m-%d') AS d FROM workout_logs
     WHERE user_id = ${userId} AND status = 'completed' AND start_time >= DATE_SUB(${today}, INTERVAL ${days} DAY)
     ORDER BY d DESC`);
  return rows.map((r) => r.d);
}

/** Distinct 'YYYY-MM-DD' days with any workout after `today - days`. */
async function distinctDaysAfter(userId, today, days, tx) {
  const rows = await query(tx, Prisma.sql`
    SELECT DISTINCT DATE_FORMAT(start_time, '%Y-%m-%d') AS d FROM workout_logs
     WHERE user_id = ${userId} AND DATE(start_time) > DATE_SUB(${today}, INTERVAL ${days} DAY)`);
  return rows.map((r) => r.d);
}

/** Completed workouts in the 7 days up to `today`: distinct days + active seconds (paused time removed). */
async function weeklySummary(userId, today, tx) {
  const [r] = await query(tx, Prisma.sql`
    SELECT COUNT(DISTINCT DATE(start_time)) AS workouts,
           COALESCE(SUM(GREATEST(0, COALESCE(duration_seconds, 0) - COALESCE(paused_seconds, 0))), 0) AS secs
      FROM workout_logs WHERE user_id = ${userId} AND status = 'completed'
       AND DATE(start_time) > DATE_SUB(${today}, INTERVAL 7 DAY) AND DATE(start_time) <= ${today}`);
  return { workouts: Number(r.workouts) || 0, secs: Number(r.secs) || 0 };
}

/** Most recent start_time as 'YYYY-MM-DD', or null. */
async function latestDay(userId, tx) {
  const [r] = await query(tx, Prisma.sql`SELECT DATE_FORMAT(MAX(start_time), '%Y-%m-%d') AS d FROM workout_logs WHERE user_id = ${userId}`);
  return r?.d || null;
}

// ── Lifecycle (start / pause / resume / end) ──────────────────────────────
// Time arithmetic stays in SQL (NOW(), TIMESTAMPDIFF) so a session's duration is
// measured by one clock — the database's — exactly as before.

const LOG_SUMMARY = {
  id: true, workout_type: true, rep_count: true, start_time: true, end_time: true, status: true,
  duration_seconds: true, paused_seconds: true, calories_burned: true,
};
const LOG_LIST = {
  id: true, workout_type: true, rep_count: true, start_time: true, end_time: true, status: true,
  duration_seconds: true, paused_seconds: true, difficulty_rating: true, session_notes: true, calories_burned: true,
};

/** Start an 'active' session. Returns { id, start_time }. */
async function insertActive(userId, workoutType, tx) {
  const row = await client(tx).workout_logs.create({
    data: { user_id: userId, workout_type: workoutType, status: 'active' },
    select: { id: true, start_time: true },
  });
  return row;
}

/** { id, status, pause_started_at, paused_seconds } of one of the user's sessions, or null. */
async function findOwnedState(logId, userId, tx) {
  return client(tx).workout_logs.findFirst({
    where: { id: logId, user_id: userId },
    select: { id: true, status: true, pause_started_at: true, paused_seconds: true },
  });
}

async function markPaused(logId, userId, tx) {
  await exec(tx, Prisma.sql`UPDATE workout_logs SET status = 'paused', pause_started_at = NOW() WHERE id = ${logId} AND user_id = ${userId}`);
}

/** Resume and fold the finished pause into paused_seconds. */
async function resume(logId, userId, tx) {
  await exec(tx, Prisma.sql`
    UPDATE workout_logs
       SET status = 'active',
           paused_seconds = paused_seconds + TIMESTAMPDIFF(SECOND, pause_started_at, NOW()),
           pause_started_at = NULL
     WHERE id = ${logId} AND user_id = ${userId}`);
}

/** Fold an open pause into paused_seconds (used when a paused session is ended). */
async function foldOpenPause(logId, userId, tx) {
  await exec(tx, Prisma.sql`
    UPDATE workout_logs
       SET paused_seconds = paused_seconds + TIMESTAMPDIFF(SECOND, pause_started_at, NOW()), pause_started_at = NULL
     WHERE id = ${logId} AND user_id = ${userId}`);
}

/** Close the session: end_time now, duration = wall time minus pauses. */
async function finish(logId, userId, status, reps, tx) {
  await exec(tx, Prisma.sql`
    UPDATE workout_logs
       SET end_time = NOW(), status = ${status}, rep_count = ${reps},
           duration_seconds = GREATEST(TIMESTAMPDIFF(SECOND, start_time, NOW()) - paused_seconds, 0)
     WHERE id = ${logId} AND user_id = ${userId}`);
}

/** The columns a calorie estimate needs, or null. */
async function findForCalories(logId, userId, tx) {
  return client(tx).workout_logs.findFirst({
    where: { id: logId, user_id: userId },
    select: { workout_type: true, duration_seconds: true, difficulty_rating: true, status: true },
  });
}

async function setCalories(logId, userId, kcal, tx) {
  await client(tx).workout_logs.updateMany({ where: { id: logId, user_id: userId }, data: { calories_burned: kcal } });
}

/** Summary row returned to the client after a session is saved. */
async function findSummary(logId, userId, tx) {
  return compat(await client(tx).workout_logs.findFirst({ where: { id: logId, user_id: userId }, select: LOG_SUMMARY }));
}

async function setFormScore(logId, userId, score, tx) {
  await client(tx).workout_logs.updateMany({ where: { id: logId, user_id: userId }, data: { form_score: score } });
}

async function setRepCount(logId, userId, reps, tx) {
  await client(tx).workout_logs.updateMany({ where: { id: logId, user_id: userId }, data: { rep_count: reps } });
}

/**
 * Post-workout feedback on a COMPLETED session; null values leave the stored
 * value alone (COALESCE semantics).
 */
async function saveFeedback(logId, userId, { rating, notes }, tx) {
  const data = {};
  if (rating !== null) data.difficulty_rating = rating;
  if (notes !== null) data.session_notes = notes;
  if (!Object.keys(data).length) return;
  await client(tx).workout_logs.updateMany({ where: { id: logId, user_id: userId, status: 'completed' }, data });
}

async function findFeedback(logId, userId, tx) {
  return compat(await client(tx).workout_logs.findFirst({
    where: { id: logId, user_id: userId },
    select: { id: true, difficulty_rating: true, session_notes: true, calories_burned: true },
  }));
}

/** Insert an already-finished session (manual log). Returns { id }. */
async function insertCompleted({ userId, workoutType, reps, startTime, durationSeconds }, tx) {
  const row = await client(tx).workout_logs.create({
    data: {
      user_id: userId, workout_type: workoutType, status: 'completed', rep_count: reps,
      start_time: startTime, end_time: new Date(startTime.getTime() + durationSeconds * 1000), duration_seconds: durationSeconds,
    },
    select: { id: true },
  });
  return { id: row.id };
}

// ── Reads ──────────────────────────────────────────────────────────────────

async function findDetail(logId, userId, tx) {
  return compat(await client(tx).workout_logs.findFirst({ where: { id: logId, user_id: userId }, select: LOG_LIST }));
}

/** Latest sessions, newest first. */
async function listLatest(userId, limit, tx) {
  const rows = await client(tx).workout_logs.findMany({
    where: { user_id: userId }, select: LOG_LIST, orderBy: { start_time: 'desc' }, take: limit,
  });
  return rows.map((r) => compat(r));
}

// Start-of-day bounds for a 'YYYY-MM-DD' filter (stored datetimes are compared as written).
const dayBounds = (date) => ({
  gte: new Date(`${date}T00:00:00.000Z`),
  lt: new Date(Date.parse(`${date}T00:00:00.000Z`) + 86400000),
});

/** Totals for the whole filter: sessions, reps, completed. */
async function aggregate(userId, date, tx) {
  const where = { user_id: userId, ...(date ? { start_time: dayBounds(date) } : {}) };
  const db = client(tx);
  const [total, sums, completed] = await Promise.all([
    db.workout_logs.count({ where }),
    db.workout_logs.aggregate({ where, _sum: { rep_count: true } }),
    db.workout_logs.count({ where: { ...where, status: 'completed' } }),
  ]);
  return { total, reps: Number(sums._sum.rep_count) || 0, completed };
}

async function listPage(userId, date, limit, offset, tx) {
  const rows = await client(tx).workout_logs.findMany({
    where: { user_id: userId, ...(date ? { start_time: dayBounds(date) } : {}) },
    select: LOG_LIST,
    orderBy: [{ start_time: 'desc' }, { id: 'desc' }],
    take: limit,
    skip: offset,
  });
  return rows.map((r) => compat(r));
}

/** 'YYYY-MM-DD' days of a month ('YYYY-MM') with at least one session, ascending. */
async function listDaysInMonth(userId, month, tx) {
  const start = `${month}-01 00:00:00`;
  const rows = await query(tx, Prisma.sql`
    SELECT DISTINCT DATE_FORMAT(start_time, '%Y-%m-%d') AS day FROM workout_logs
     WHERE user_id = ${userId} AND start_time >= ${start} AND start_time < DATE_ADD(${start}, INTERVAL 1 MONTH)
     ORDER BY day ASC`);
  return rows.map((r) => r.day);
}

/** Distinct days (not cancelled) in the last `days` days by the DB clock. */
async function activeDaysInLastDays(userId, days, tx) {
  const rows = await query(tx, Prisma.sql`
    SELECT DISTINCT DATE_FORMAT(start_time, '%Y-%m-%d') AS d FROM workout_logs
     WHERE user_id = ${userId} AND status <> 'cancelled' AND start_time >= DATE_SUB(CURDATE(), INTERVAL ${days} DAY)`);
  return rows.map((r) => r.d);
}

/**
 * Completed sessions that count toward the day range [from, to): by the
 * client's local_date when stored, else by start_time.
 */
async function listBurnRows(userId, from, to, tx) {
  return query(tx, Prisma.sql`
    SELECT DATE_FORMAT(COALESCE(w.local_date, DATE(w.start_time)), '%Y-%m-%d') AS d,
           w.workout_type, w.duration_seconds, w.difficulty_rating, w.calories_burned
      FROM workout_logs w
     WHERE w.user_id = ${userId} AND w.status = 'completed' AND (
             (w.local_date IS NOT NULL AND w.local_date >= ${from} AND w.local_date < ${to})
             OR (w.local_date IS NULL AND w.start_time >= ${from} AND w.start_time < ${to})
           )`);
}

// ── Progression inputs ─────────────────────────────────────────────────────

/** Completed sessions of at least `minSeconds`. */
async function countQualifying(userId, minSeconds, tx) {
  return client(tx).workout_logs.count({
    where: { user_id: userId, status: 'completed', duration_seconds: { gte: minSeconds } },
  });
}

/** Distinct 'YYYY-MM-DD' days with a qualifying session in the last `days` days (DB clock). */
async function qualifyingDaysInLastDays(userId, minSeconds, days, tx) {
  const rows = await query(tx, Prisma.sql`
    SELECT DISTINCT DATE_FORMAT(start_time, '%Y-%m-%d') AS d FROM workout_logs
     WHERE user_id = ${userId} AND status = 'completed' AND COALESCE(duration_seconds, 0) >= ${minSeconds}
       AND start_time >= DATE_SUB(CURDATE(), INTERVAL ${days} DAY)`);
  return rows.map((r) => r.d);
}

/** Difficulty ratings of the latest completed sessions, newest first. */
async function recentRatings(userId, limit, tx) {
  const rows = await client(tx).workout_logs.findMany({
    where: { user_id: userId, status: 'completed', difficulty_rating: { not: null } },
    orderBy: { start_time: 'desc' }, take: limit, select: { difficulty_rating: true },
  });
  return rows.map((r) => r.difficulty_rating);
}

/** Form scores of the latest completed sessions, newest first. */
async function recentFormScores(userId, limit, tx) {
  const rows = await client(tx).workout_logs.findMany({
    where: { user_id: userId, status: 'completed', form_score: { not: null } },
    orderBy: { start_time: 'desc' }, take: limit, select: { form_score: true },
  });
  return rows.map((r) => r.form_score);
}

/** Session facts a challenge check needs, plus its age in hours by the DB clock. */
async function findForChallenge(logId, userId, tx) {
  const [row] = await query(tx, Prisma.sql`
    SELECT id, workout_type, status, rep_count, duration_seconds, TIMESTAMPDIFF(HOUR, end_time, NOW()) AS age_hours
      FROM workout_logs WHERE id = ${logId} AND user_id = ${userId}`);
  return row || null;
}

// ── Training insights inputs (all windows use the DB clock) ────────────────

/** [{ status, n }] for sessions started in the last `days` days. */
async function countByStatusSince(userId, days, tx) {
  return query(tx, Prisma.sql`
    SELECT status, COUNT(*) AS n FROM workout_logs
     WHERE user_id = ${userId} AND start_time >= NOW() - INTERVAL ${days} DAY GROUP BY status`);
}

/** Average length (seconds) of completed sessions in the last 7 days, or null. */
async function avgCompletedSecondsLast7Days(userId, tx) {
  const [r] = await query(tx, Prisma.sql`
    SELECT AVG(duration_seconds) AS avg_secs FROM workout_logs
     WHERE user_id = ${userId} AND status = 'completed' AND start_time >= NOW() - INTERVAL 7 DAY`);
  return r?.avg_secs != null ? Number(r.avg_secs) : null;
}

/** Newest-first distinct 'YYYY-MM-DD' days with any session in the last 14 days. */
async function recentDistinctDays(userId, limit, tx) {
  const rows = await query(tx, Prisma.sql`
    SELECT DISTINCT DATE_FORMAT(start_time, '%Y-%m-%d') AS d FROM workout_logs
     WHERE user_id = ${userId} AND start_time >= NOW() - INTERVAL 14 DAY ORDER BY d DESC LIMIT ${limit}`);
  return rows.map((r) => r.d);
}

/** Active minutes (pauses excluded) of completed sessions in the last 7 days. */
async function activeMinutesLast7Days(userId, tx) {
  const [r] = await query(tx, Prisma.sql`
    SELECT COALESCE(SUM(GREATEST(0, ROUND(
             (COALESCE(duration_seconds, TIMESTAMPDIFF(SECOND, start_time, end_time)) - COALESCE(paused_seconds, 0)) / 60
           ))), 0) AS mins
      FROM workout_logs
     WHERE user_id = ${userId} AND status = 'completed' AND start_time >= NOW() - INTERVAL 7 DAY`);
  return Number(r?.mins) || 0;
}

/** ISO-week active-minute buckets over the last 8 weeks, newest first: [{ yw, mins }]. */
async function weeklyActiveMinutes(userId, tx) {
  return query(tx, Prisma.sql`
    SELECT YEARWEEK(start_time, 3) AS yw,
           COALESCE(SUM(GREATEST(0, ROUND(
             (COALESCE(duration_seconds, TIMESTAMPDIFF(SECOND, start_time, end_time)) - COALESCE(paused_seconds, 0)) / 60
           ))), 0) AS mins
      FROM workout_logs
     WHERE user_id = ${userId} AND status = 'completed' AND start_time >= NOW() - INTERVAL 56 DAY
     GROUP BY yw ORDER BY yw DESC LIMIT 8`);
}

module.exports = {
  countByStatusSince, avgCompletedSecondsLast7Days, recentDistinctDays, activeMinutesLast7Days, weeklyActiveMinutes,
  countQualifying, qualifyingDaysInLastDays, recentRatings, recentFormScores, findForChallenge,
  listRecentForUser, countOnDay, daysSinceLastCompleted, completedDayCountLast7,
  completedDaysSince, distinctDaysAfter, weeklySummary, latestDay,
  insertActive, findOwnedState, markPaused, resume, foldOpenPause, finish, findForCalories, setCalories,
  findSummary, setFormScore, setRepCount, saveFeedback, findFeedback, insertCompleted,
  findDetail, listLatest, aggregate, listPage, listDaysInMonth, activeDaysInLastDays, listBurnRows,
};
