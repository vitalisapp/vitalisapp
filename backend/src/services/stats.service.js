// Stats — business logic. (Daily stats.) DB access lives in repositories/.
const DailyStatRepo = require('../repositories/DailyStatRepo');
const { dbToday } = require('../repositories/_helpers');
const { getBurnForDay } = require('./energy.service');

// Today's daily_stats row (DB-local day), or zeroed defaults when none.
async function getDailyStats(userId) {
  // The DB server's CURDATE() is the source of truth — avoids UTC off-by-one
  // when app TZ != UTC.
  const base = (await DailyStatRepo.findForToday(userId)) || { calories_burned: 0, steps: 0, workout_duration_mins: 0 };
  const today = await dbToday();
  const burn = await getBurnForDay(userId, today).catch(() => null);
  return burn ? { ...base, calories_burned: burn.total, burn } : base;
}


module.exports = { getDailyStats };
