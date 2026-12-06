const DailyStatRepo = require('../repositories/DailyStatRepo');
const WorkoutLogRepo = require('../repositories/WorkoutLogRepo');
const { clientDateFromQuery } = require('../utils/clientDate');

// Persist today's activity counters. daily_stats accumulates via upsert.
// stat_date follows the browser's calendar day when provided, falling back to
// the server clock for older clients (same rule as dashboard reads).
async function logDailyStats(userId, { calories, steps, minutes, localDate }) {
  const day = clientDateFromQuery({ today: localDate });
  await DailyStatRepo.addToDay(userId, day, { calories, steps, minutes });
  return { affectedRows: 1 };
}

async function getWorkoutHistory(userId) {
  return WorkoutLogRepo.listRecentForUser(userId, 50);
}

module.exports = { logDailyStats, getWorkoutHistory };
