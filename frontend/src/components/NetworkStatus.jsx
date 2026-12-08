// NetworkStatus — the ONE app-wide connection indicator (persistent banner level).
//
// VITALIS is online-first: logging, plans and every AI feature (Gemini meal scans, coach,
// progress-photo review) need the server and the internet. Instead of every screen failing
// with its own message, this pill explains the situation once. Priority:
//   1. offline            — the browser reports no connection (a hint, not proof)
//   2. server unreachable — we're online but repeated requests to VITALIS failed
//   3. reconnecting       — only the real-time (Socket.IO) link dropped; shown subtly, and only
//                           if it stays down a few seconds so brief blips don't flash
// When the server comes back, active data is refetched automatically (no user action needed).
// Fixed-position pill = no layout shift.
import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';
import { queryClient } from '../lib/queryClient.js';
import { useConnectionStore, retryConnectionNow } from '../lib/connectionState.js';
import './networkStatus.css';

const BACK_ONLINE_MS = 3000;
const RECONNECT_GRACE_MS = 4000;

export default function NetworkStatus() {
  const online = useConnectionStore((s) => s.online);
  const serverReachable = useConnectionStore((s) => s.serverReachable);

  const [showBack, setShowBack] = useState(false);
  const [showReconnecting, setShowReconnecting] = useState(false);

  // All transitions are driven from the store subscription (an external system), not from
  // render-time effects: 'Back online' confirmation + automatic refetch on recovery, and a
  // debounced real-time notice (socket.io reconnects within a second on a normal blip).
  useEffect(() => {
    const isDown = (s) => !s.online || !s.serverReachable;
    let wasDown = isDown(useConnectionStore.getState());
    let backTimer = null;
    let reconTimer = null;
    const apply = (s) => {
      const down = isDown(s);
      if (down) {
        wasDown = true;
        clearTimeout(backTimer);
        setShowBack(false);
      } else if (wasDown) {
        wasDown = false;
        setShowBack(true);
        queryClient.refetchQueries({ type: 'active' }).catch(() => {});
        clearTimeout(backTimer);
        backTimer = setTimeout(() => setShowBack(false), BACK_ONLINE_MS);
      }
      clearTimeout(reconTimer);
      if (s.realtime === 'reconnecting' && !down) {
        reconTimer = setTimeout(() => setShowReconnecting(true), RECONNECT_GRACE_MS);
      } else {
        setShowReconnecting(false);
      }
    };
    const unsubscribe = useConnectionStore.subscribe(apply);
    return () => {
      unsubscribe();
      clearTimeout(backTimer);
      clearTimeout(reconTimer);
    };
  }, []);

  if (!online) {
    return (
      <div className="net-status is-offline" role="status" aria-live="polite">
        <Icon name="wifi_off" />
        <span>
          <strong>You&apos;re offline.</strong> Saving logs and AI features (meal scan, coach, photo review) need an internet connection.
        </span>
      </div>
    );
  }
  if (!serverReachable) {
    return (
      <div className="net-status is-offline is-actionable" role="status" aria-live="polite">
        <Icon name="cloud_off" />
        <span>
          <strong>Unable to connect to VITALIS.</strong> Retrying…
        </span>
        <button type="button" className="net-status-action" onClick={retryConnectionNow}>
          Retry now
        </button>
      </div>
    );
  }
  if (showBack) {
    return (
      <div className="net-status is-online" role="status" aria-live="polite">
        <Icon name="wifi" />
        <span>Back online</span>
      </div>
    );
  }
  if (showReconnecting) {
    return (
      <div className="net-status is-reconnecting" role="status" aria-live="polite">
        <Icon name="sync" />
        <span>Connection interrupted. Reconnecting…</span>
      </div>
    );
  }
  return null;
}
