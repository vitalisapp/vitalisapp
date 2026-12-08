import { useEffect, useState } from 'react';
import Modal from '../../../../components/ui/Modal.jsx';
import ActivitySummaryView from '../../../../components/activity/ActivitySummaryView.jsx';
import { getSharedView } from '../../ActivityMap/utils/activitySharingApi.js';

/** Read-only view opened from a Messenger activity card. Does not touch the viewer's own history. */
export default function SharedActivityModal({ shareId, onClose }) {
  const [state, setState] = useState({ status: 'loading', data: null, message: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!shareId) return undefined;
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ status: 'loading', data: null, message: '' });
    getSharedView(shareId)
      .then((data) => { if (alive) setState({ status: 'ready', data, message: '' }); })
      .catch((e) => {
        if (!alive) return;
        const gone = e?.status === 404 || e?.status === 410;
        setState({ status: gone ? 'gone' : 'error', data: null, message: gone ? 'This activity is no longer available.' : 'Could not load this activity.' });
      });
    return () => { alive = false; };
  }, [shareId, attempt]);

  return (
    <Modal isOpen={Boolean(shareId)} onClose={onClose} title="Shared activity" icon="directions_run" size="lg">
      {state.status === 'loading' && <p role="status" className="text-[var(--text-muted)] text-[length:var(--fs-13)]">Loading activity…</p>}
      {(state.status === 'gone' || state.status === 'error') && (
        <div role="alert" className="text-center py-6">
          <p className="text-[var(--text-primary)] mb-2">{state.message}</p>
          {state.status === 'error' && (
            <button type="button" className="text-[var(--accent)] font-semibold" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
          )}
        </div>
      )}
      {state.status === 'ready' && <ActivitySummaryView activity={state.data} />}
    </Modal>
  );
}
