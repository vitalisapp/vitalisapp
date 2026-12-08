// Central "where does this notification go?" mapping. Pure logic — no React, no DOM —
// so it is unit-testable with node --test and shared by the bell panel, the
// Notifications page and (via the same rules) the push service worker.
//
// Never trusts a stored URL blindly: only same-origin paths whose pathname is a known
// app route are accepted, and the query string is rebuilt from a whitelist of keys
// (so a tampered row can neither redirect off-site nor smuggle params).
//
// To support a new notification type: add a rule to SOURCE_RULES (or a row in
// CATEGORY_DESTINATIONS) — cards and hooks need no change.

/** Same-origin in-app paths only (mirrors backend utils/notificationTemplates.safeUrl). */
function isSafePath(value) {
  if (typeof value !== 'string') return false;
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f\u007f\s]/.test(value)) return false;
  return value.length > 0 && value.length <= 255 && value.startsWith('/') && !value.startsWith('//');
}

// Routes a notification may open (see app/routes/AppRoutes.jsx). Exact match on pathname.
const KNOWN_PATHS = new Set([
  '/dashboard', '/plans', '/activity-map', '/workouts', '/profile', '/logs', '/meal-tracker',
  '/community', '/community/messages', '/notifications', '/preferences', '/help-support',
]);

// Query keys a destination may carry, each with a validator.
const positiveInt = (v) => /^[1-9]\d{0,9}$/.test(v);
const QUERY_WHITELIST = {
  '/community/messages': { with: positiveInt, panel: (v) => v === 'requests' },
};

/**
 * Validate an app URL and rebuild it from whitelisted parts.
 * @returns {string|null} a safe "/path?query" or null
 */
export function sanitizeAppUrl(value) {
  if (!isSafePath(value)) return null;
  let parsed;
  try { parsed = new URL(value, 'http://app.invalid'); } catch { return null; }
  if (parsed.origin !== 'http://app.invalid') return null;
  const path = parsed.pathname.replace(/(.)\/+$/, '$1');
  if (!KNOWN_PATHS.has(path)) return null;
  const allowed = QUERY_WHITELIST[path] || {};
  const qs = new URLSearchParams();
  for (const [k, v] of parsed.searchParams) {
    if (allowed[k] && allowed[k](v) && !qs.has(k)) qs.set(k, v);
  }
  const query = qs.toString();
  return query ? `${path}?${query}` : path;
}

const positiveId = (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : null);

/** Open one friend's conversation. */
export const chatPath = (userId) => {
  const id = positiveId(userId);
  return id ? `/community/messages?with=${id}` : '/community/messages';
};
export const REQUESTS_PATH = '/community/messages?panel=requests';

// Per-source rules, tried first. Return a path or null to fall through.
// Stale rows are handled here: friend rows saved before deep links point to the
// Community feed ('/community'), which is not where friend requests live.
const SOURCE_RULES = {
  message: (n) => {
    if (n.related_type === 'user' && positiveId(n.related_id)) return chatPath(n.related_id);
    const stored = sanitizeAppUrl(n.url);
    if (stored && stored.startsWith('/community/messages')) return stored;
    return '/community/messages'; // older rows: sender unknown, open the inbox
  },
  friend: (n) => {
    const stored = sanitizeAppUrl(n.url);
    if (stored && stored.startsWith('/community/messages')) return stored;
    return REQUESTS_PATH;
  },
  reminder: () => '/dashboard',
  reminder_test: () => '/dashboard',
  plan: () => '/plans',
  auth: () => '/profile',
  test: () => '/preferences',
};

// Last resort by category. SYSTEM has none: such rows only get marked read.
const CATEGORY_DESTINATIONS = {
  TRAINING: '/logs',
  ACTIVITY: '/activity-map',
  NUTRITION: '/meal-tracker',
  PROGRESS: '/logs',
  RECOVERY: '/logs',
  GOAL: '/dashboard',
  SOCIAL: '/community/messages',
};

/** Community/Messenger live only in the member app; admins are bounced from them. */
function isMemberOnlySocialPath(to) {
  return typeof to === 'string' && (to === '/community' || to.startsWith('/community/'));
}

/**
 * Sender name of a message notification ("Alex: see you at 6" -> "Alex"), for older rows that
 * were saved before notifications carried the sender's id. Only a hint: Messenger matches it
 * against the viewer's own contacts and acts only on a single exact match.
 */
export function senderNameOf(n) {
  const text = String(n?.message || '');
  const i = text.indexOf(': ');
  if (i < 1 || i > 60) return null;
  return text.slice(0, i).trim() || null;
}

/**
 * Resolve the destination of a notification.
 * Order: source rule → validated stored url → category fallback → none.
 * @param {{ source?: string|null, category?: string, url?: string|null, related_type?: string|null, related_id?: number|null }} n
 * @param {{ admin?: boolean }} [opts] admin: the console has no Messenger/Community, so social
 *   destinations resolve to none (the notification is just read in place) instead of bouncing the admin.
 * @returns {{ to: string|null, actionable: boolean, senderName?: string }} senderName is set only for
 *   message notifications without a sender id (legacy rows), to pick the chat dynamically.
 */
export function resolveNotificationDestination(n, { admin = false } = {}) {
  if (!n || typeof n !== 'object') return { to: null, actionable: false };
  const source = String(n.source || '').toLowerCase();
  const rule = Object.prototype.hasOwnProperty.call(SOURCE_RULES, source) ? SOURCE_RULES[source] : null;
  const to = (rule && rule(n))
    || sanitizeAppUrl(n.url)
    || CATEGORY_DESTINATIONS[String(n.category || '').toUpperCase()]
    || null;
  if (admin && isMemberOnlySocialPath(to)) return { to: null, actionable: false };
  const legacyMessage = source === 'message' && !(n.related_type === 'user' && positiveId(n.related_id));
  const senderName = legacyMessage && to && !to.includes('?with=') ? senderNameOf(n) : null;
  return { to, actionable: Boolean(to), ...(senderName ? { senderName } : {}) };
}

/** Parse the `?with=` / `?panel=` params of the messages route (already-validated ints only). */
export function readMessengerIntent(search) {
  const qs = new URLSearchParams(search || '');
  const withId = qs.get('with');
  return {
    withId: withId && positiveInt(withId) ? Number(withId) : null,
    panel: qs.get('panel') === 'requests' ? 'requests' : null,
  };
}
