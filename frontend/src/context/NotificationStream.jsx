// Single app-wide SSE connection (survives navigation; pages subscribe).
import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { API_BASE_URL } from '../app/config/env.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { notificationSound } from '../lib/notificationSound.js';
import { clearAppBadge } from '../lib/appBadge.js';
import { clearTabTitle } from '../lib/tabTitle.js';
import { syncPushSubscription } from '../lib/pushNotifications.js';

const NotificationStreamContext = createContext({
  subscribe: /** @type {(fn: (notification: any) => void) => () => void} */ (() => () => {}),
  // Housekeeping events: { type: 'read', id?, all? } from another tab/device, { type: 'resync' } after a reconnect.
  subscribeSync: /** @type {(fn: (event: any) => void) => () => void} */ (() => () => {}),
});

export const NotificationStreamProvider = ({ children = undefined }) => {
  const { user, sessionValid } = useAuth();
  // Proven session only: stale cache + dead cookie would instantly 401.
  const userId = sessionValid === true ? (user?.id ?? null) : null;
  const listeners = useRef(new Set());
  const syncListeners = useRef(new Set());

  const subscribe = useCallback((fn) => {
    listeners.current.add(fn);
    return () => { listeners.current.delete(fn); };
  }, []);

  const subscribeSync = useCallback((fn) => {
    syncListeners.current.add(fn);
    return () => { syncListeners.current.delete(fn); };
  }, []);

  useEffect(() => {
    if (!userId) return;

    // Re-register this browser's push subscription for the signed-in account (idempotent;
    // also re-assigns a shared device after an account switch). Never blocks or throws.
    syncPushSubscription().catch(() => {});

    let es = null;
    let retryTimer = null;
    let retryDelay = 3000;
    let destroyed = false;

    // Alert sound: once per live event, here at the single source of truth (one
    // EventSource per tab), so it can't double up with however many components
    // subscribe. Best-effort — play() never throws and never blocks delivery.
    notificationSound.arm();

    const emit = (payload) => {
      notificationSound.play(payload, userId).catch(() => {});
      for (const fn of [...listeners.current]) {
        try {
          fn(payload);
        } catch {
          /* one bad listener must not break the others */
        }
      }
    };

    const emitSync = (event) => {
      for (const fn of [...syncListeners.current]) {
        try { fn(event); } catch { /* isolate listeners */ }
      }
    };
    let connectedBefore = false;

    const connect = () => {
      if (destroyed) return;

      // withCredentials sends the session cookie (required cross-origin).
      es = new EventSource(
        `${API_BASE_URL}/api/notifications/stream/${encodeURIComponent(userId)}`,
        { withCredentials: true }
      );

      es.onopen = () => {
        retryDelay = 3000;
        // Anything created while the stream was down was missed: tell views to refetch.
        if (connectedBefore) emitSync({ type: 'resync' });
        connectedBefore = true;
      };

      // Another tab/device marked notifications read. Named event: onmessage never sees it.
      es.addEventListener('read-sync', (e) => {
        try { emitSync({ type: 'read', ...JSON.parse(e.data) }); } catch { /* ignore malformed */ }
      });

      es.onmessage = (e) => {
        try {
          emit(JSON.parse(e.data));
        } catch {
          /* ignore malformed payloads */
        }
      };

      es.onerror = () => {
        // EventSource hides HTTP status: probe once; dead sessions stay closed.
        es.close();
        if (destroyed) return;
        import('../lib/apiClient.js').then(async ({ apiGet }) => {
          try {
            await apiGet(`/api/notifications/${encodeURIComponent(userId)}`, { timeoutMs: 5000, skipAuthRedirect: true });
          } catch (err) {
            if (err?.status === 401 || err?.status === 403) return; // stay closed, no retry spam
          }
          if (!destroyed) {
            retryTimer = setTimeout(() => {
              retryDelay = Math.min(retryDelay * 1.5, 30000);
              connect();
            }, retryDelay);
          }
        }).catch(() => {
          if (!destroyed) {
            retryTimer = setTimeout(() => {
              retryDelay = Math.min(retryDelay * 1.5, 30000);
              connect();
            }, retryDelay);
          }
        });
      };
    };

    connect();

    return () => {
      destroyed = true;
      clearTimeout(retryTimer);
      es?.close();
      // Logout / account switch: forget per-session sound state (mute setting stays per user).
      notificationSound.disarm();
      notificationSound.reset();
      clearAppBadge(); // the previous user's unread count must not linger on the icon
      clearTabTitle(); // ...nor in the browser tab title
    };
  }, [userId]);

  return (
    <NotificationStreamContext.Provider value={{ subscribe, subscribeSync }}>
      {children}
    </NotificationStreamContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useNotificationStream = () => useContext(NotificationStreamContext);

export default NotificationStreamContext;
