// notification_preferences — per-user push switches, quiet hours, timezone.
const { client } = require('./_helpers');

/** @returns {Promise<object|null>} the stored row (all preference columns) or null */
async function findByUserId(userId, tx) {
  return client(tx).notification_preferences.findUnique({ where: { user_id: userId } });
}

/** @param {object} values every preference column (flags, quiet_start, quiet_end, timezone) */
async function upsert(userId, values, tx) {
  await client(tx).notification_preferences.upsert({
    where: { user_id: userId },
    create: { user_id: userId, ...values },
    update: values,
  });
}

module.exports = { findByUserId, upsert };
