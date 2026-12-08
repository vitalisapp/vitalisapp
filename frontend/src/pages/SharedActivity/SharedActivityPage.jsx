import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ActivitySummaryView from '../../components/activity/ActivitySummaryView.jsx';
import { getPublicActivity } from '../../features/user/ActivityMap/utils/activitySharingApi.js';

// /share/activity/:token — public, read-only, no login. Shows only the privacy-filtered payload.
export default function SharedActivityPage() {
  const { token } = useParams();
  const [state, setState] = useState({ status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ status: 'loading', data: null });
    getPublicActivity(token)
      .then((data) => { if (alive) setState({ status: 'ready', data }); })
      .catch((e) => {
        if (!alive) return;
        setState({ status: e?.status === 410 ? 'revoked' : e?.status === 404 || e?.status === 400 ? 'missing' : 'error', data: null });
      });
    return () => { alive = false; };
  }, [token, attempt]);

  return (
    <main className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] px-4 py-8">
      <meta name="robots" content="noindex,nofollow" />
      <div className="mx-auto w-full max-w-[520px]">
        {state.status === 'loading' && <p role="status" className="text-center text-[var(--text-muted)]">Loading activity…</p>}
        {state.status === 'ready' && <ActivitySummaryView activity={state.data} />}
        {state.status === 'revoked' && (
          <div role="alert" className="text-center py-16">
            <h1 className="text-[length:var(--fs-20)] font-bold mb-2">This link was turned off</h1>
            <p className="text-[var(--text-muted)]">The owner stopped sharing this activity.</p>
          </div>
        )}
        {state.status === 'missing' && (
          <div role="alert" className="text-center py-16">
            <h1 className="text-[length:var(--fs-20)] font-bold mb-2">Link not found</h1>
            <p className="text-[var(--text-muted)]">This activity link is not valid.</p>
          </div>
        )}
        {state.status === 'error' && (
          <div role="alert" className="text-center py-16">
            <p className="mb-3">We couldn’t load this activity.</p>
            <button type="button" className="text-[var(--accent)] font-semibold" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
          </div>
        )}
        <p className="mt-8 text-center text-[length:var(--fs-12)] text-[var(--text-muted)]">Shared from VITALIS</p>
      </div>
    </main>
  );
}
