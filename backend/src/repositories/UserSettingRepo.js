// user_settings — one row per user (units / step goal / theme).
const { client } = require('./_helpers');

const COLUMNS = { units: true, step_goal: true, theme: true };

/** @returns {Promise<{units:string, step_goal:number, theme:string}|null>} */
async function findByUserId(userId, tx) {
  return client(tx).user_settings.findUnique({ where: { user_id: userId }, select: COLUMNS });
}

/** Insert or overwrite the three settings for a user. */
async function upsert(userId, { units, step_goal, theme }, tx) {
  await client(tx).user_settings.upsert({
    where: { user_id: userId },
    create: { user_id: userId, units, step_goal, theme },
    update: { units, step_goal, theme, updated_at: new Date() },
  });
}

module.exports = { findByUserId, upsert };
