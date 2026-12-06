// Security — business logic. (Active device sessions list + single-session removal.)
const UserSessionRepo = require('../repositories/UserSessionRepo');

// All sessions for the logged in user.
async function getSessions(userId, deviceId) {
  const rows = await UserSessionRepo.listForUser(userId);
  return rows.map((r) => ({
    id: r.id,
    device_type: r.device,
    browser: r.browser,
    os: r.os,
    ip_address: r.ip_address,
    city: r.location,
    country: '',
    last_active: r.created_at,
    is_current: r.device_id === deviceId ? 1 : 0,
  }));
}

// Removes one of the caller's own sessions. Returns true when a row was deleted.
async function deleteSession(sessionId, userId) {
  return UserSessionRepo.deleteOwned(sessionId, userId);
}

module.exports = { getSessions, deleteSession };
