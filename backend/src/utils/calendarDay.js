// Calendar-day boundaries in the application's notification timezone (Asia/Manila, the same zone the
// reminders use). "Today" and "Yesterday" are calendar days, not "the last 48 hours".
//
// Timestamps are stored as UTC, so the boundaries are returned as UTC instants. Queries can then use a
// plain range (created_at >= from AND created_at < to) and keep using the index; no SQL date
// functions are applied to the column.
const NOTIFICATION_TIMEZONE = 'Asia/Manila';

const fmtCache = new Map();
function parts(date, timeZone) {
  if (!fmtCache.has(timeZone)) {
    fmtCache.set(timeZone, new Intl.DateTimeFormat('en-US', {
      timeZone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23',
    }));
  }
  const o = {};
  for (const p of fmtCache.get(timeZone).formatToParts(date)) if (p.type !== 'literal') o[p.type] = Number(p.value);
  return o;
}

/** Offset of `timeZone` from UTC at an instant, in ms (positive east of UTC). */
function offsetMs(date, timeZone) {
  const p = parts(date, timeZone);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(date.getTime() / 1000) * 1000;
}

/** The UTC instant at which calendar day y-m-d starts in `timeZone`. Month/day overflow rolls over. */
function startOfZonedDay(y, m, d, timeZone = NOTIFICATION_TIMEZONE) {
  const guess = Date.UTC(y, m - 1, d);
  let t = guess - offsetMs(new Date(guess), timeZone);
  t = guess - offsetMs(new Date(t), timeZone); // second pass settles DST-style offset changes
  return new Date(t);
}

/**
 * The window the header modal may show: from the start of Yesterday up to (not including) the start
 * of Tomorrow, both in `timeZone`. Handles month and year rollover.
 * @returns {{ from: Date, to: Date }}
 */
function recentWindow(now = new Date(), timeZone = NOTIFICATION_TIMEZONE) {
  const { year, month, day } = parts(now, timeZone);
  return { from: startOfZonedDay(year, month, day - 1, timeZone), to: startOfZonedDay(year, month, day + 1, timeZone) };
}

module.exports = { NOTIFICATION_TIMEZONE, startOfZonedDay, recentWindow };
