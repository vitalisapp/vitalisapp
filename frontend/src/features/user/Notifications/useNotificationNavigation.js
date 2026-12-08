import { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { resolveNotificationDestination } from './notificationNavigation.js';

/**
 * One click handler for every notification surface (bell panel, Notifications page).
 *
 * Click = mark read (if unread, once) + optional "before" hook (e.g. close the panel)
 * + navigate to the resolved destination. A failed read request never blocks navigation
 * (`onMarkRead` is expected to swallow its own errors, and is not awaited). Notifications
 * with no destination are only marked read. Read notifications still navigate.
 *
 * @param {{ onMarkRead?: (id:number)=>unknown, onBeforeNavigate?: ()=>void }} opts
 */
export function useNotificationNavigation({ onMarkRead, onBeforeNavigate, admin = false } = {}) {
  const navigate = useNavigate();
  const inflight = useRef(new Set()); // ids whose read request is still running (double-click guard)

  return useCallback((n) => {
    if (!n) return;
    if (!n.is_read && n.id != null && !inflight.current.has(n.id)) {
      inflight.current.add(n.id);
      Promise.resolve(onMarkRead?.(n.id))
        .catch(() => {})
        .finally(() => { inflight.current.delete(n.id); });
    }
    const { to, senderName } = resolveNotificationDestination(n, { admin });
    if (!to) return;
    onBeforeNavigate?.();
    // Router state (not the URL) tells the destination page this visit came from a notification:
    // Messenger then never "restores the last chat" over it, and can pick the chat by sender name.
    navigate(to, { state: { fromNotification: true, ...(senderName ? { senderName } : {}) } });
  }, [navigate, onMarkRead, onBeforeNavigate, admin]);
}
