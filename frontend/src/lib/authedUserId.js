// Which user id the Topbar may use for authenticated polls (notifications,
// profile). A page may pass `userId`, but not every page does — falling back to
// the signed-in user keeps notifications working everywhere. Nothing is fetched
// until the session is PROVEN (a stale cache + dead cookie would 401-spam).
export function resolveAuthedUserId({ userId, user, sessionValid } = {}) {
  if (sessionValid !== true) return null;
  return userId ?? user?.id ?? null;
}
