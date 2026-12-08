// Seasonal Experiences — the ONE place that knows which events exist, when they run, and what they say.
// Pure data (no React, no DOM) so it is unit-testable and easy to extend: adding a future event means
// adding one entry here plus its artwork in features/seasonal/art.jsx. Nothing else hard-codes a date.
//
// This is a decorative layer only. It never changes colours, layout or behaviour of the app.
// The ids MUST match backend/src/services/settings.service.js (SEASONAL_IDS) and the migration CHECK
// constraint; tests/unit/seasonal.test.js keeps the frontend and backend lists identical.

/** Calendar the seasons follow, regardless of the device's own timezone. */
export const SEASONAL_TIMEZONE = 'Asia/Manila';

export const SEASONAL_MODES = Object.freeze(['dynamic', 'manual', 'off']);

/**
 * Each event:
 *  id         stable identifier (stored in the database)
 *  name       display name
 *  start/end  inclusive month/day window, recurring every year. start > end wraps over New Year.
 *  priority   higher wins when windows overlap
 *  greeting   { title, text } shown in the dashboard banner. `{year}` is replaced by the Manila year.
 *  effect     motion style for the banner: 'snow' | 'confetti' | 'hearts' | 'rays' | 'bats' | 'none'
 *  places     where this event may decorate: logo (small accessory by the brand mark), banner (user
 *             dashboard strip). Admin consoles only ever get 'logo' — see ADMIN_PLACES.
 */
export const SEASONAL_EVENTS = Object.freeze([
  {
    id: 'christmas', name: 'Christmas',
    start: { month: 12, day: 1 }, end: { month: 12, day: 31 }, priority: 10,
    greeting: { title: 'Merry Christmas!', text: 'Warm wishes from Vitalis. A little movement keeps the season bright.' },
    effect: 'snow', places: ['logo', 'banner'],
  },
  {
    id: 'new_year', name: 'New Year',
    start: { month: 1, day: 1 }, end: { month: 1, day: 7 }, priority: 10,
    greeting: { title: 'Happy New Year {year}!', text: 'A fresh start. Here is to a stronger, healthier you.' },
    effect: 'confetti', places: ['logo', 'banner'],
  },
  {
    id: 'valentines', name: "Valentine's Day",
    start: { month: 2, day: 1 }, end: { month: 2, day: 14 }, priority: 10,
    greeting: { title: "Happy Valentine's Day!", text: 'Show your heart some love with a workout today.' },
    effect: 'hearts', places: ['logo', 'banner'],
  },
  {
    id: 'summer', name: 'Summer',
    start: { month: 3, day: 1 }, end: { month: 5, day: 31 }, priority: 5,
    greeting: { title: 'Summer is here!', text: 'Stay hydrated, train smart and enjoy the sunshine.' },
    effect: 'rays', places: ['logo', 'banner'],
  },
  {
    id: 'independence_day', name: 'Independence Day',
    start: { month: 6, day: 12 }, end: { month: 6, day: 12 }, priority: 20,
    greeting: { title: 'Maligayang Araw ng Kalayaan!', text: 'Mabuhay ang Pilipinas. Happy Independence Day from Vitalis.' },
    effect: 'none', places: ['logo', 'banner'],
  },
  {
    id: 'halloween', name: 'Halloween',
    start: { month: 10, day: 1 }, end: { month: 10, day: 31 }, priority: 10,
    greeting: { title: 'Happy Halloween!', text: 'No tricks here. Just treats for your fitness streak.' },
    effect: 'bats', places: ['logo', 'banner'],
  },
]);

export const SEASONAL_IDS = Object.freeze(SEASONAL_EVENTS.map((e) => e.id));

/** Admin workspaces stay operational: only the small static logo accessory, never banners or motion. */
export const ADMIN_PLACES = Object.freeze(['logo']);

/**
 * Routes where decorative motion is switched off (and banners are never shown): live tracking,
 * camera-based detection and the Messenger. They stay focused on accuracy and responsiveness.
 */
export const PERFORMANCE_ROUTE_PREFIXES = Object.freeze([
  '/activity-map', // live jogging map + GPS tracking
  '/workouts',     // camera-based workout detection
  '/community',    // Messenger / realtime social
  '/meal-tracker', // hosts the Photo-to-Macro camera
]);

/** Storage key for the per-account cache (never shared between accounts). */
export const seasonalCacheKey = (userId) => `vitalis_seasonal:${userId}`;

export const DEFAULT_PREFERENCES = Object.freeze({
  mode: 'off', // opt-in: nobody gets decorations they did not choose
  manualId: null,
  animations: true,
});

/** @returns {typeof SEASONAL_EVENTS[number] | null} */
export function getSeasonalEvent(id) {
  return SEASONAL_EVENTS.find((e) => e.id === id) || null;
}
