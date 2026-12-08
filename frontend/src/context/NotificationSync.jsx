// Mounted once for the whole app (inside NotificationStreamProvider). It is the ONLY place that
// connects the SSE stream to the notification store, so there is exactly one listener per event no matter
// how many views (header modal, Notifications page) are open, and no listener can leak or double up.
//
// It also owns everything that must stay true on every page, not just where the Topbar happens to be:
//   - signed-in account  -> store reset on switch/logout, first load of the recent list + unread total
//   - unread count       -> browser tab title and the installed-app icon badge
//   - reconnect          -> recover missed events (recent list, count, page one) without refetching history
//   - local midnight     -> the Today/Yesterday window moves; refresh it and regroup
import { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useNotificationStream } from './NotificationStream.jsx';
import { useNotificationStore } from '../stores/notificationStore.js';
import { notificationSound } from '../lib/notificationSound.js';
import { updateAppBadge } from '../lib/appBadge.js';
import { updateTabTitle } from '../lib/tabTitle.js';
import { dayNumber, msUntilNextDay } from '../lib/notificationTime.js';

export function NotificationSync() {
  const { user, sessionValid } = useAuth();
  // Proven session only (same rule as the stream): a stale cache must not fire requests that 401.
  const userId = sessionValid === true ? (user?.id ?? null) : null;
  const { subscribe, subscribeSync } = useNotificationStream();
  const unread = useNotificationStore((s) => s.unread);

  // Account switch / login / logout, then the first authoritative load.
  useEffect(() => {
    const store = useNotificationStore.getState();
    store.setUser(userId);
    if (!userId) return undefined;
    let cancelled = false;
    store.loadRecent({ force: true }).then(() => {
      if (cancelled) return;
      // Unread that were already waiting (arrived while the app was closed): one sound each, once per device.
      notificationSound.announceUnread(useNotificationStore.getState().recent.all.items, userId).catch(() => {});
    });
    return () => { cancelled = true; };
  }, [userId]);

  // Live notifications and housekeeping events from the one SSE connection.
  useEffect(() => {
    if (!userId) return undefined;
    const offLive = subscribe((payload) => {
      const added = useNotificationStore.getState().receive(payload);
      // No id (very old payload shape): we cannot place it, so reconcile instead of guessing.
      if (!added && payload && payload.id == null) useNotificationStore.getState().refreshUnread();
    });
    const offSync = subscribeSync((ev) => {
      const store = useNotificationStore.getState();
      if (ev?.type === 'read') store.onRemoteRead(ev);
      else if (ev?.type === 'resync') {
        store.resync().then(() => {
          notificationSound.announceUnread(useNotificationStore.getState().recent.all.items, userId).catch(() => {});
        });
      }
    });
    return () => { offLive(); offSync(); };
  }, [userId, subscribe, subscribeSync]);

  // Same count in the bell badge, the tab title and the PWA icon: all read from the store.
  useEffect(() => {
    if (!userId || unread == null) return;
    updateAppBadge(unread);
    updateTabTitle(unread);
  }, [unread, userId]);

  // Left open across midnight: refresh the window and regroup. Also re-checked when the tab wakes up,
  // because timers are throttled (or the machine slept) while it was hidden.
  useEffect(() => {
    if (!userId) return undefined;
    let timer = null;
    let day = dayNumber(new Date());
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => tick(), msUntilNextDay());
    };
    const tick = () => {
      day = dayNumber(new Date());
      useNotificationStore.getState().rollover();
      arm();
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible' && dayNumber(new Date()) !== day) tick();
    };
    arm();
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [userId]);

  return null;
}

export default NotificationSync;
