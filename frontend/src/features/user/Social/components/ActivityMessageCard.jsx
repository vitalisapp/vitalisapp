import { memo, useState } from 'react';
import RouteSvg from '../../../../components/activity/RouteSvg.jsx';
import { dayPartTitle, formatDuration } from '../../../../components/activity/activityFormat.js';
import SharedActivityModal from './SharedActivityModal.jsx';

/**
 * Rich card for a message with message_type === 'activity'. The route preview is the
 * privacy-sanitized one the server put on the message; "View Activity" opens a read-only view.
 */
function ActivityMessageCard({ activity }) {
  const [open, setOpen] = useState(false);
  if (!activity || activity.available === false) {
    return (
      <div className="vmsg-actcard is-gone">
        <span className="material-symbols-outlined" aria-hidden="true">directions_run</span>
        <span>This activity is no longer available.</span>
      </div>
    );
  }
  const title = dayPartTitle(activity.created_at);
  return (
    <div className="vmsg-actcard">
      <RouteSvg segments={activity.route_segments} reason={activity.route_available ? null : 'no_gps'} className="vmsg-actcard-map" label={`${title} route`} />
      <div className="vmsg-actcard-body">
        <p className="vmsg-actcard-brand">VITALIS</p>
        <p className="vmsg-actcard-title">{title}</p>
        <dl className="vmsg-actcard-stats">
          <div><dt>Distance</dt><dd>{Number(activity.distance_km || 0).toFixed(2)} km</dd></div>
          <div><dt>Time</dt><dd>{formatDuration(activity.duration_s)}</dd></div>
          <div><dt>Pace</dt><dd>{activity.pace ? `${activity.pace}/km` : '–'}</dd></div>
        </dl>
        <button type="button" className="vmsg-actcard-btn" onClick={() => setOpen(true)}>View Activity</button>
      </div>
      {open && <SharedActivityModal shareId={activity.share_id} onClose={() => setOpen(false)} />}
    </div>
  );
}

export default memo(ActivityMessageCard);
