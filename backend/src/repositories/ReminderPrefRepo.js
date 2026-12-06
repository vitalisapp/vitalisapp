// reminder_prefs — per-user reminder switches.
const { client } = require('./_helpers');

const COLUMNS = { log_reminders: true, workout_reminders: true, motivation: true, progress: true, email_weekly: true };

async function findByUserId(userId, tx) {
  return client(tx).reminder_prefs.findUnique({ where: { user_id: userId }, select: COLUMNS });
}

/** @param {{log_reminders:boolean, workout_reminders:boolean, motivation:boolean, progress:boolean, email_weekly:boolean}} values */
async function upsert(userId, values, tx) {
  await client(tx).reminder_prefs.upsert({
    where: { user_id: userId },
    create: { user_id: userId, ...values },
    update: values,
  });
}

module.exports = { findByUserId, upsert };
