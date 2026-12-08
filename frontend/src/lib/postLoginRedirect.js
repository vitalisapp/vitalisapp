// Remembers where a signed-out visitor was heading (e.g. a push notification opened a
// deep link after the session expired) and sends them there once they sign in.
// Only validated in-app destinations are stored or returned; entries expire quickly.
import { sanitizeAppUrl } from '../features/user/Notifications/notificationNavigation.js';

const KEY = 'vitalis:post-login';
const MAX_AGE_MS = 10 * 60 * 1000;

export function rememberDestination({ pathname = '', search = '' } = {}) {
  const to = sanitizeAppUrl(`${pathname}${search}`);
  if (!to) return;
  try { sessionStorage.setItem(KEY, JSON.stringify({ to, at: Date.now() })); } catch { /* storage blocked */ }
}

/** The remembered destination, without forgetting it (safe to call during render). */
export function peekDestination() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const { to, at } = JSON.parse(raw);
    if (Date.now() - Number(at) > MAX_AGE_MS) return null;
    return sanitizeAppUrl(to);
  } catch { return null; }
}

export function clearDestination() {
  try { sessionStorage.removeItem(KEY); } catch { /* storage blocked */ }
}
