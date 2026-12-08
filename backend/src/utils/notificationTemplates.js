// Notification templates — pure functions, no I/O.
//
// Decides, for one notification, WHAT a push should say and WHETHER it may be
// pushed at all. The in-app text (`message`) is untouched; push text is generic by
// default so nothing sensitive (weights, calories, measurements, AI assessments)
// is ever printed on a lock screen.
//
// To add a notification type: pass `source` (+ optional url/title/pushBody) to
// notifyUser(), and add one entry to TEMPLATES below (see docs/NOTIFICATIONS.md).

// Preference groups (columns notification_preferences.push_<group>).
const GROUPS = ['messages', 'friends', 'reminders', 'goals', 'system'];

// Self-logged confirmations ("Workout complete…") are feedback for something the
// user just did on screen: in-app only, never a push.
const NEVER_PUSH_SOURCES = new Set(['task', 'client']);

const PRIORITIES = ['low', 'normal', 'high'];

const DAY = 60 * 60 * 24;

// Same-origin paths only (see safeUrl). Keys are notification `source` values.
const TEMPLATES = {
  message:  { group: 'messages',  title: 'New message',       pushBody: 'You have a new message.',       url: '/community/messages', priority: 'normal', urgency: 'high', ttl: DAY },
  friend:   { group: 'friends',   title: 'Friends',           pushBody: 'You have a new friend update.', url: '/community/messages', priority: 'normal', ttl: DAY * 3 },
  reminder: { group: 'reminders', title: 'Vitalis reminder',  pushBody: 'You have a new reminder.',      url: '/dashboard',          priority: 'low',    ttl: 60 * 60 * 6 },
  auth:     { group: 'system',    title: 'Security notice',   pushBody: 'There was new activity on your account. Open Vitalis to review it.', url: '/profile', priority: 'high', urgency: 'high', ttl: DAY },
  plan:     { group: 'goals',     title: 'Plan complete',     pushBody: 'You finished your plan. Choose your next one.', url: '/plans', priority: 'normal', ttl: DAY * 3 },
  // Reminder previews from Preferences → "Test" (own switch group, not counted as scheduled reminders).
  reminder_test: { group: 'reminders', title: 'Vitalis reminder', pushBody: 'You have a new reminder.', url: '/dashboard', priority: 'low', ttl: 60 * 10 },
  test:     { group: 'system',    title: 'Test notification', pushBody: 'Push notifications are working on this device.', url: '/preferences', priority: 'normal', urgency: 'high', ttl: 60 * 10, force: true },
};

// Fallbacks by category when a notification carries no known source.
const CATEGORY_FALLBACK = {
  GOAL:     { group: 'goals', title: 'Goal update',     pushBody: 'There is an update on your goal.',     url: '/dashboard', priority: 'normal', ttl: DAY },
  PROGRESS: { group: 'goals', title: 'Progress update', pushBody: 'There is an update on your progress.', url: '/dashboard', priority: 'normal', ttl: DAY },
};
const DEFAULT_TEMPLATE = { group: 'system', title: 'Vitalis', pushBody: 'You have a new notification.', url: '/notifications', priority: 'normal', ttl: DAY };

/**
 * Only same-origin, in-app paths may be a destination. Rejects absolute URLs,
 * protocol-relative (//host), backslashes, control characters and javascript:.
 * @param {unknown} value
 * @returns {string | null}
 */
function safeUrl(value) {
  if (typeof value !== 'string') return null;
  // Check the RAW value: trimming first would hide a trailing newline/control char.
  // eslint-disable-next-line no-control-regex
  if (/[\\\u0000-\u001f\u007f\s]/.test(value)) return null;
  if (!value || value.length > 255) return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  return value;
}

/** Plain text for a notification surface: no control chars, collapsed spaces, bounded. */
function cleanText(value, max) {
  // eslint-disable-next-line no-control-regex
  const s = String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

function cleanPriority(value, fallback) {
  const p = String(value || '').toLowerCase();
  return PRIORITIES.includes(p) ? p : fallback;
}

/**
 * Describe how one notification is delivered as a push.
 * @param {{ category?: string, source?: string | null, title?: string | null, pushBody?: string | null, pushTag?: string | null, url?: string | null, priority?: string | null }} n
 * @returns {{ pushable: boolean, force: boolean, group: string, title: string, body: string, url: string, tag?: string, priority: string, ttl: number }}
 */
function describePush(n = {}) {
  const source = String(n.source || '').toLowerCase();
  const category = String(n.category || '').toUpperCase();
  const base = TEMPLATES[source] || CATEGORY_FALLBACK[category] || DEFAULT_TEMPLATE;
  return {
    pushable: !NEVER_PUSH_SOURCES.has(source),
    force: Boolean(base.force),
    group: base.group,
    title: cleanText(n.title || base.title, 60),
    body: cleanText(n.pushBody || base.pushBody, 140),
    url: safeUrl(n.url) || base.url,
    // Same tag = the newer notification replaces the older one (chat from one person).
    tag: cleanText(n.pushTag, 64) || undefined,
    priority: cleanPriority(n.priority, base.priority),
    // Web Push delivery urgency (separate from `priority`, which also lifts quiet hours).
    // Android holds 'normal' pushes while idle/in battery saver; chat and alerts must not wait.
    urgency: base.urgency || (cleanPriority(n.priority, base.priority) === 'low' ? 'low' : 'normal'),
    ttl: base.ttl,
  };
}

module.exports = { GROUPS, PRIORITIES, TEMPLATES, safeUrl, cleanText, cleanPriority, describePush };
