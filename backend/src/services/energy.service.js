// Energy expenditure: every source of "calories burned" in one place.
//
// The dashboard's remaining budget is  target − eaten + burned. Before this
// service, `burned` only came from the manual "Log activity" form
// (daily_stats), so finishing a workout or a GPS run never changed it.
// Burn is now derived per day from three sources:
//   manual     daily_stats.calories_burned        (Log activity form)
//   workouts   workout_logs.calories_burned       (completed sessions)
//   activities activity_logs.calories             (GPS / manual runs)
// Derived at read time, so deleting a run or a session can never leave a
// stale total behind.
const BmiRecordRepo = require('../repositories/BmiRecordRepo');
const FitnessGoalRepo = require('../repositories/FitnessGoalRepo');
const UserProfileRepo = require('../repositories/UserProfileRepo');
const DailyStatRepo = require('../repositories/DailyStatRepo');
const WorkoutLogRepo = require('../repositories/WorkoutLogRepo');
const ActivityLogRepo = require('../repositories/ActivityLogRepo');
const { estimateWorkoutKcal, estimateActivityKcal, DEFAULT_WEIGHT_KG, eatBackFactor, creditedKcal } = require('../utils/energyBurn');

/**
 * Best known body weight: latest weigh-in, else active goal, else profile.
 * `tx` is an optional Prisma transaction client (when called mid-transaction).
 */
async function getUserWeightKg(userId, tx) {
  let kg = null;
  try {
    kg = (await BmiRecordRepo.findLatestPositiveWeightKg(userId, tx))
      ?? (await FitnessGoalRepo.findActiveWeightKg(userId, tx))
      ?? (await UserProfileRepo.findWeightKg(userId, tx));
  } catch { kg = null; }
  return Number.isFinite(kg) && kg > 0 ? kg : DEFAULT_WEIGHT_KG;
}

/** Active goal type (LOSE_WEIGHT, …) or null. */
async function getActiveGoalType(userId) {
  return (await FitnessGoalRepo.findActiveGoalType(userId).catch(() => null)) || null;
}

/** Net kcal for one session row; uses the stored value when present. */
function workoutKcal(row, weightKg) {
  const stored = Number(row.calories_burned);
  if (Number.isFinite(stored) && stored > 0) return Math.round(stored);
  // Sessions saved before calories were tracked (or stored as 0): estimate.
  return estimateWorkoutKcal({
    workoutType: row.workout_type,
    durationSeconds: row.duration_seconds,
    weightKg,
    difficulty: row.difficulty_rating,
  });
}

/** Net kcal for one activity row; measured/stored value wins, else estimate. */
function activityKcal(row, weightKg) {
  const stored = Number(row.calories);
  if (Number.isFinite(stored) && stored > 0) return Math.round(stored);
  return estimateActivityKcal({
    durationSeconds: row.duration,
    distanceKm: row.distance,
    weightKg,
  });
}

/**
 * Burn per day in [from, to) — dates are 'YYYY-MM-DD'.
 * @returns {Promise<Map<string, { manual: number, workouts: number, activities: number, total: number }>>}
 */
async function getBurnByDay(userId, from, to) {
  const [manualRows, workoutRes, activityRes, weightKg, goalType] = await Promise.all([
    DailyStatRepo.listBurnBetween(userId, from, to),
    WorkoutLogRepo.listBurnRows(userId, from, to),
    ActivityLogRepo.listBurnRows(userId, from, to),
    getUserWeightKg(userId),
    getActiveGoalType(userId),
  ]);
  const factor = eatBackFactor(goalType);

  const out = new Map();
  const bucket = (d) => {
    if (!out.has(d)) out.set(d, { manual: 0, workouts: 0, activities: 0, total: 0, credited: 0, eatBackFactor: factor, goalType });
    return out.get(d);
  };
  for (const r of manualRows) if (r.d) bucket(r.d).manual += Number(r.kcal) || 0;
  for (const r of workoutRes) if (r.d) bucket(r.d).workouts += workoutKcal(r, weightKg);
  for (const r of activityRes) if (r.d) bucket(r.d).activities += activityKcal(r, weightKg);
  for (const b of out.values()) {
    b.total = b.manual + b.workouts + b.activities;
    // What actually goes back into the calorie budget (goal-aware).
    b.credited = creditedKcal(b.total, goalType);
  }
  return out;
}

function addDaysISO(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

const EMPTY_BURN = Object.freeze({ manual: 0, workouts: 0, activities: 0, total: 0, credited: 0 });

/** Burn breakdown for a single day. */
async function getBurnForDay(userId, date) {
  const map = await getBurnByDay(userId, date, addDaysISO(date, 1));
  if (map.has(date)) return { ...map.get(date) };
  const goalType = await getActiveGoalType(userId);
  return { ...EMPTY_BURN, eatBackFactor: eatBackFactor(goalType), goalType };
}

module.exports = { getActiveGoalType, getUserWeightKg, getBurnByDay, getBurnForDay, workoutKcal, activityKcal, addDaysISO, EMPTY_BURN };
