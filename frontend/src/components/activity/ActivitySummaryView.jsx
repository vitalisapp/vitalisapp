import RouteSvg from './RouteSvg.jsx';
import { dayPartTitle, formatDate, formatDuration } from './activityFormat.js';

const Stat = ({ label, value, hint }) => (
  <div className="min-w-0">
    <p className="text-[length:var(--fs-11)] text-[var(--text-muted)]">{label}</p>
    <p className="text-[length:var(--fs-20)] font-semibold tabular-nums text-[var(--text-primary)] leading-tight">{value}</p>
    {hint && <p className="text-[length:var(--fs-11)] text-[var(--text-muted)]">{hint}</p>}
  </div>
);

/**
 * Read-only summary of a shared run (server payload from /api/activity/shared or /api/public/activity).
 * Shows only what the payload contains — never raw GPS, never invented values.
 */
export default function ActivitySummaryView({ activity }) {
  if (!activity) return null;
  const title = dayPartTitle(activity.created_at);
  const calories = activity.calories != null
    ? <Stat label={activity.calories_source === 'measured' ? 'Calories' : 'Calories (estimated)'} value={`${activity.calories} kcal`} />
    : null;
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl overflow-hidden border border-[var(--border-light)]">
        <RouteSvg segments={activity.route_segments} reason={activity.route_unavailable_reason} className="w-full h-auto block" label={`${title} route`} />
      </div>
      {activity.route_hidden && activity.route_available && (
        <p className="text-[length:var(--fs-12)] text-[var(--text-muted)]">The start and end of this route are hidden for privacy. Distance and time are for the full run.</p>
      )}
      <div>
        <h2 className="text-[length:var(--fs-20)] font-bold text-[var(--text-primary)]">{title}</h2>
        <p className="text-[length:var(--fs-13)] text-[var(--text-muted)]">
          {activity.owner_name ? `${activity.owner_name} · ` : ''}{formatDate(activity.created_at)}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Stat label="Distance" value={`${Number(activity.distance_km || 0).toFixed(2)} km`} />
        <Stat label="Time" value={formatDuration(activity.duration_s)} />
        <Stat label="Avg pace" value={activity.pace ? `${activity.pace} /km` : '–'} />
        {calories}
      </div>
      <p className="text-[length:var(--fs-12)] font-extrabold tracking-wide text-[var(--accent)]">VITALIS</p>
    </div>
  );
}
