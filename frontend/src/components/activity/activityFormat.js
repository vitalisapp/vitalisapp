// Display helpers for shared runs (viewer's own locale / time zone).
export { formatShareDuration as formatDuration, formatShareDate as formatDate } from '../../features/user/ActivityMap/utils/activityShare.js';

// "Morning Run" / "Afternoon Run" / "Evening Run" in the VIEWER's time zone.
export function dayPartTitle(iso) {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return 'Run';
  const h = d.getHours();
  return `${h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening'} Run`;
}
