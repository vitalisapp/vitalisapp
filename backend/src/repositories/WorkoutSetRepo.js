// workout_sets — the set/rep/weight rows that belong to a workout log.
const { Prisma, client, query, compat } = require('./_helpers');

/**
 * Replace every set of a log (empty array just clears them).
 * @param {{exercise_name:string, set_number:number, reps:number|null, weight:number|null,
 *   duration_seconds:number|null, distance_meters:number|null}[]} sets
 */
async function replaceForLog(logId, userId, sets, tx) {
  const db = client(tx);
  await db.workout_sets.deleteMany({ where: { workout_log_id: logId, user_id: userId } });
  if (!sets || sets.length === 0) return;
  await db.workout_sets.createMany({
    data: sets.map((s) => ({
      workout_log_id: logId, user_id: userId, exercise_name: s.exercise_name, set_number: s.set_number,
      reps: s.reps, weight_kg: s.weight, duration_seconds: s.duration_seconds, distance_meters: s.distance_meters,
    })),
  });
}

/** Sets of one log in display order. */
async function listForLog(logId, userId, tx) {
  const rows = await client(tx).workout_sets.findMany({
    where: { workout_log_id: logId, user_id: userId },
    select: { id: true, exercise_name: true, set_number: true, reps: true, weight_kg: true, duration_seconds: true, distance_meters: true },
    orderBy: [{ exercise_name: 'asc' }, { set_number: 'asc' }, { id: 'asc' }],
  });
  return rows.map((r) => compat(r));
}

/** Per-log rollup (set rows, volume, best weight, distinct exercises) for the given log ids. */
async function summarizeForLogs(logIds, userId, tx) {
  if (!logIds.length) return [];
  return query(tx, Prisma.sql`
    SELECT workout_log_id, COUNT(*) AS set_rows, ROUND(SUM(weight_kg * reps)) AS volume_kg,
           MAX(weight_kg) AS best_weight_kg, COUNT(DISTINCT exercise_name) AS exercise_count
      FROM workout_sets
     WHERE workout_log_id IN (${Prisma.join(logIds)}) AND user_id = ${userId}
     GROUP BY workout_log_id`);
}

/** Total held/active seconds across a log's sets. */
async function sumDurationForLog(logId, userId, tx) {
  const a = await client(tx).workout_sets.aggregate({ where: { workout_log_id: logId, user_id: userId }, _sum: { duration_seconds: true } });
  return Number(a._sum.duration_seconds) || 0;
}

/**
 * Lifted volume (kg × reps) of sets whose session started between `fromDaysAgo`
 * (older bound, null = unbounded) and strictly before `toDaysAgo` days ago (0 = no upper bound). DB clock.
 */
async function volumeBetween(userId, { fromDaysAgo = null, toDaysAgo = 0 } = {}, tx) {
  const newer = toDaysAgo > 0 ? Prisma.sql`AND wl.start_time < NOW() - INTERVAL ${toDaysAgo} DAY` : Prisma.empty;
  const older = fromDaysAgo == null ? Prisma.empty : Prisma.sql`AND wl.start_time >= NOW() - INTERVAL ${fromDaysAgo} DAY`;
  const [r] = await query(tx, Prisma.sql`
    SELECT ROUND(SUM(ws.weight_kg * ws.reps)) AS vol FROM workout_sets ws
      JOIN workout_logs wl ON ws.workout_log_id = wl.id
     WHERE wl.user_id = ${userId} AND ws.reps IS NOT NULL ${newer} ${older}`);
  return Number(r?.vol) || 0;
}

module.exports = { volumeBetween, replaceForLog, listForLog, summarizeForLogs, sumDurationForLog };
