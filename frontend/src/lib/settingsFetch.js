// One GET /api/settings for everyone who needs it at login (theme + seasonal appearance).
// Callers arriving while a request is in flight (or within a short window after it) share its promise,
// so signing in costs a single request instead of one per provider. Failures are shared too, and the
// window is short enough that a later retry always makes a fresh request.
import { apiGet } from './apiClient.js';

const SHARE_WINDOW_MS = 1500;
let shared = null;
let sharedAt = 0;

/** @returns {Promise<any>} the raw /api/settings response ({ settings }) */
export function fetchSettingsShared() {
  const now = Date.now();
  if (shared && now - sharedAt < SHARE_WINDOW_MS) return shared;
  sharedAt = now;
  shared = apiGet('/api/settings', { skipAuthRedirect: true });
  return shared;
}
