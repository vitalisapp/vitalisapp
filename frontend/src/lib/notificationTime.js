// Calendar days for notifications. The backend decides what "Today" and "Yesterday" mean in
// Asia/Manila (backend/src/utils/calendarDay.js); the client must group by the SAME zone, otherwise a
// notification could be listed under "Today" in the header while the server filtered it differently.
import { zonedParts, msUntilNextMidnight } from './seasonal/resolver.js';

export const NOTIFICATION_TIMEZONE = 'Asia/Manila';

/** Whole calendar days since 1970-01-01 of the instant's date in the notification timezone. */
export function dayNumber(date) {
  const p = zonedParts(date, NOTIFICATION_TIMEZONE);
  return Date.UTC(p.year, p.month - 1, p.day) / 86400000;
}

/** Calendar days between `date` and `now` in the notification timezone (0 = today, 1 = yesterday). */
export function dayDiff(date, now = new Date()) {
  return Math.round(dayNumber(now) - dayNumber(date));
}

/** Milliseconds until the next calendar day starts in the notification timezone. */
export const msUntilNextDay = (now = new Date()) => msUntilNextMidnight(now, NOTIFICATION_TIMEZONE);
