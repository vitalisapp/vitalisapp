// Notification preferences — per-user channel/category switches, quiet hours, timezone.
// Missing table (migration not applied yet) → defaults, never an error, so the rest of
// the notification system keeps working before the migration is run.
const db = require('../config/db');
const { AppError } = require('../utils/errors');
const { GROUPS } = require('../utils/notificationTemplates');

const DEFAULT_TZ = process.env.REMINDER_TZ || 'Asia/Manila';
const FLAG_KEYS = ['push_enabled', ...GROUPS.map((g) => `push_${g}`)];

const DEFAULTS = Object.freeze({
  push_enabled: true,
  push_messages: true,
  push_friends: true,
  push_reminders: true,
  push_goals: true,
  push_system: true,
  quiet_start: null,
  quiet_end: null,
  timezone: null,
});

const isMissingSchema = (e) => e && (e.errno === 1146 || e.errno === 1054 || e.code === 'ER_NO_SUCH_TABLE');

function validTimeZone(tz) {
  if (typeof tz !== 'string' || !tz || tz.length > 64) return false;
  try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch { return false; }
}

function shape(row) {
  const out = { ...DEFAULTS };
  if (!row) return out;
  for (const k of FLAG_KEYS) out[k] = Boolean(row[k]);
  out.quiet_start = row.quiet_start == null ? null : Number(row.quiet_start);
  out.quiet_end = row.quiet_end == null ? null : Number(row.quiet_end);
  out.timezone = row.timezone || null;
  return out;
}

async function getPrefs(userId) {
  try {
    const [rows] = await db.execute(
      `SELECT ${FLAG_KEYS.join(', ')}, quiet_start, quiet_end, timezone FROM notification_preferences WHERE user_id = ? LIMIT 1`,
      [userId]
    );
    return shape(rows?.[0]);
  } catch (e) {
    if (isMissingSchema(e)) return shape(null);
    throw e;
  }
}

/** Merge a validated partial update into the stored prefs and return the result. */
async function savePrefs(userId, patch = {}) {
  const next = { ...(await getPrefs(userId)) };
  for (const k of FLAG_KEYS) if (typeof patch[k] === 'boolean') next[k] = patch[k];
  if (patch.quiet_start !== undefined) next.quiet_start = patch.quiet_start;
  if (patch.quiet_end !== undefined) next.quiet_end = patch.quiet_end;
  // Quiet hours are a pair: one end without the other would never apply.
  if ((next.quiet_start == null) !== (next.quiet_end == null)) {
    throw new AppError('Set both a start and an end time for quiet hours, or clear both.', 400, 'INVALID_QUIET_HOURS');
  }
  if (patch.timezone !== undefined) {
    if (patch.timezone !== null && !validTimeZone(patch.timezone)) throw new AppError('Unknown time zone.', 400, 'INVALID_TIMEZONE');
    next.timezone = patch.timezone;
  }
  const cols = [...FLAG_KEYS, 'quiet_start', 'quiet_end', 'timezone'];
  try {
    await db.execute(
      `INSERT INTO notification_preferences (user_id, ${cols.join(', ')})
         VALUES (?, ${cols.map(() => '?').join(', ')})
       ON DUPLICATE KEY UPDATE ${cols.map((k) => `${k} = VALUES(${k})`).join(', ')}`,
      [userId, ...FLAG_KEYS.map((k) => (next[k] ? 1 : 0)), next.quiet_start, next.quiet_end, next.timezone]
    );
  } catch (e) {
    if (isMissingSchema(e)) throw new AppError('Notification settings need the notifications_push migration — run npm run db:migrate', 503, 'NEEDS_MIGRATION');
    throw e;
  }
  return next;
}

/** Minutes since local midnight for `date` in `timeZone`. */
function localMinutes(date, timeZone) {
  const tz = validTimeZone(timeZone) ? timeZone : DEFAULT_TZ;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const get = (t) => Number(parts.find((p) => p.type === t)?.value || 0);
  return get('hour') * 60 + get('minute');
}

/** True when `now` falls inside the user's quiet window (supports windows crossing midnight). */
function isQuietNow(prefs, now = new Date()) {
  const { quiet_start: s, quiet_end: e } = prefs || {};
  if (s == null || e == null || s === e) return false;
  const m = localMinutes(now, prefs.timezone);
  return s < e ? m >= s && m < e : m >= s || m < e;
}

module.exports = { DEFAULT_TZ, DEFAULTS, FLAG_KEYS, getPrefs, savePrefs, isQuietNow, validTimeZone, localMinutes };
