// user_sessions — one row per signed-in device.
const { Prisma, client, query } = require('./_helpers');

/** Latest sessions (max 50) that carry a device id, newest first. */
async function listForUser(userId, tx) {
  return client(tx).user_sessions.findMany({
    where: { user_id: userId, device_id: { not: null } },
    select: {
      id: true, device: true, browser: true, os: true,
      ip_address: true, location: true, created_at: true, device_id: true,
    },
    orderBy: { created_at: 'desc' },
    take: 50,
  });
}

/** Delete one of the user's own sessions. @returns {Promise<boolean>} true when a row was removed */
async function deleteOwned(sessionId, userId, tx) {
  const { count } = await client(tx).user_sessions.deleteMany({ where: { id: sessionId, user_id: userId } });
  return count > 0;
}

/** Most recent session 'YYYY-MM-DD' (stored date), or null. */
async function latestDay(userId, tx) {
  const [r] = await query(tx, Prisma.sql`SELECT DATE_FORMAT(MAX(created_at), '%Y-%m-%d') AS d FROM user_sessions WHERE user_id = ${userId}`);
  return r?.d || null;
}

module.exports = { listForUser, deleteOwned, latestDay };
