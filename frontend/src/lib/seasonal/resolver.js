// Seasonal date resolution + effective-experience rules. Pure functions: pass any Date (tests use
// controlled dates; nothing here reads the clock). The seasons follow Asia/Manila, not the device
// timezone, and the active event is DERIVED every time. It is never stored.
import {
  SEASONAL_EVENTS, SEASONAL_IDS, SEASONAL_TIMEZONE, SEASONAL_MODES, PERFORMANCE_ROUTE_PREFIXES, DEFAULT_PREFERENCES, getSeasonalEvent,
} from './registry.js';

const fmtCache = new Map();
function formatter(timeZone) {
  if (!fmtCache.has(timeZone)) {
    fmtCache.set(timeZone, new Intl.DateTimeFormat('en-US', {
      timeZone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23',
    }));
  }
  return fmtCache.get(timeZone);
}

/** Calendar parts of an instant in the given timezone. */
export function zonedParts(date, timeZone = SEASONAL_TIMEZONE) {
  const out = {};
  for (const p of formatter(timeZone).formatToParts(date)) if (p.type !== 'literal') out[p.type] = Number(p.value);
  return { year: out.year, month: out.month, day: out.day, hour: out.hour, minute: out.minute, second: out.second };
}

const ord = (month, day) => month * 100 + day;

/** Is a month/day inside an event's recurring window? (handles windows that wrap over New Year) */
export function isInWindow(event, month, day) {
  const now = ord(month, day);
  const a = ord(event.start.month, event.start.day);
  const b = ord(event.end.month, event.end.day);
  return a <= b ? now >= a && now <= b : now >= a || now <= b;
}

/**
 * The event whose window contains this instant (Manila calendar), or null. Overlaps resolve by
 * priority, then by registry order, so the result is deterministic.
 */
export function resolveDynamic(date = new Date(), events = SEASONAL_EVENTS, timeZone = SEASONAL_TIMEZONE) {
  const { month, day } = zonedParts(date, timeZone);
  let best = null;
  for (const e of events) {
    if (!isInWindow(e, month, day)) continue;
    if (!best || e.priority > best.priority) best = e;
  }
  return best;
}

/** Milliseconds until the next midnight in the seasonal timezone (+1s so the new day is surely in). */
export function msUntilNextMidnight(date = new Date(), timeZone = SEASONAL_TIMEZONE) {
  const { hour, minute, second } = zonedParts(date, timeZone);
  const elapsed = ((hour * 60 + minute) * 60 + second) * 1000 + date.getMilliseconds();
  return 24 * 60 * 60 * 1000 - elapsed + 1000;
}

/** Normalise whatever came from the server/cache into safe preferences (unknown values fall back). */
export function normalizePreferences(raw) {
  const mode = SEASONAL_MODES.includes(raw?.seasonal_appearance_mode ?? raw?.mode) ? (raw.seasonal_appearance_mode ?? raw.mode) : DEFAULT_PREFERENCES.mode;
  const idRaw = raw?.seasonal_appearance_id ?? raw?.manualId ?? null;
  const manualId = SEASONAL_IDS.includes(idRaw) ? idRaw : null;
  const anim = raw?.seasonal_animations_enabled ?? raw?.animations;
  return {
    mode,
    manualId,
    animations: anim === undefined || anim === null ? true : anim === true || Number(anim) === 1,
  };
}

/**
 * Which experience is on screen?
 *  off     -> none (original VITALIS)
 *  manual  -> the user's pick, any time of year (invalid/missing pick falls back to the calendar)
 *  dynamic -> whatever the Manila calendar says, or none outside every window
 * @returns {{ event: object|null, source: 'off'|'manual'|'dynamic' }}
 */
export function resolveEffective(prefs, date = new Date()) {
  const p = normalizePreferences(prefs);
  if (p.mode === 'off') return { event: null, source: 'off' };
  if (p.mode === 'manual' && p.manualId) return { event: getSeasonalEvent(p.manualId), source: 'manual' };
  return { event: resolveDynamic(date), source: 'dynamic' };
}

/** Performance-sensitive routes: no motion, no banner. */
export function isPerformanceRoute(pathname) {
  const path = String(pathname || '');
  return PERFORMANCE_ROUTE_PREFIXES.some((p) => path === p || path.startsWith(p + '/'));
}

/** Replace {year} (Manila year) in greeting copy. */
export function formatGreeting(greeting, date = new Date()) {
  if (!greeting) return null;
  const year = String(zonedParts(date).year);
  return { title: greeting.title.replace('{year}', year), text: greeting.text.replace('{year}', year) };
}
