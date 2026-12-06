// user_challenges — challenges a user has completed (one row per user + challenge key).
const { client, compat, isUniqueViolation } = require('./_helpers');

/** [{ challenge_key, best_value, completed_at }] */
async function listForUser(userId, tx) {
  const rows = await client(tx).user_challenges.findMany({
    where: { user_id: userId }, select: { challenge_key: true, best_value: true, completed_at: true },
  });
  return rows.map((r) => compat(r));
}

/**
 * Record a completion; an existing row only ever keeps the higher best_value.
 * @returns {Promise<boolean>} true when this is the first completion
 */
async function recordBest(userId, key, workoutLogId, value, tx) {
  const db = client(tx);
  const existing = await db.user_challenges.findFirst({ where: { user_id: userId, challenge_key: key }, select: { id: true, best_value: true } });
  if (!existing) {
    try {
      await db.user_challenges.create({ data: { user_id: userId, challenge_key: key, workout_log_id: workoutLogId, best_value: value } });
      return true;
    } catch (err) {
      if (!isUniqueViolation(err)) throw err;
      // lost a race with a concurrent completion — fall through to the update path
    }
  }
  await db.user_challenges.updateMany({
    where: { user_id: userId, challenge_key: key, OR: [{ best_value: null }, { best_value: { lt: value } }] },
    data: { best_value: value },
  });
  return false;
}

module.exports = { listForUser, recordBest };
