import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../lib/apiClient.js';
import { sanitizeAppUrl } from '../features/user/Notifications/notificationNavigation.js';

/**
 * Handles a push-notification click in an already-open tab. The service worker posts
 * { type: 'vitalis:navigate', url, id } instead of reloading the page, so the SPA
 * routes there client-side. The url is re-validated here (never trusted), the
 * notification is marked read best-effort, and the worker is acknowledged so it
 * doesn't fall back to a full-page navigation.
 * Must render inside <Router>.
 */
export function usePushClickNavigation(enabled = true) {
  const navigate = useNavigate();
  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined' || !navigator.serviceWorker) return undefined;
    const onMessage = (event) => {
      const d = event.data;
      if (!d || d.type !== 'vitalis:navigate') return;
      event.ports?.[0]?.postMessage({ ok: true });
      const id = Number(d.id);
      if (Number.isInteger(id) && id > 0) {
        apiFetch(`/api/notifications/${id}/read`, { method: 'PUT' }).catch(() => {});
      }
      navigate(sanitizeAppUrl(d.url) || '/notifications');
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onMessage);
  }, [enabled, navigate]);
}
