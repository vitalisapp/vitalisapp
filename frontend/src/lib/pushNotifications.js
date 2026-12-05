// Browser side of Web Push: capability detection, permission, subscribe/unsubscribe.
// Nothing here asks for permission on its own — enablePush() is only called from a click.
import { apiGet, apiPost } from './apiClient.js';

const READY_TIMEOUT_MS = 4000;

export function isPushSupported() {
  return typeof window !== 'undefined'
    && 'serviceWorker' in navigator
    && 'PushManager' in window
    && 'Notification' in window;
}

/** 'granted' | 'denied' | 'default' | 'unsupported' */
export function getPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

/** iOS/iPadOS only deliver web push to apps added to the Home Screen. */
export function needsHomeScreenInstall() {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
  return ios && !standalone;
}

function urlBase64ToUint8Array(base64) {
  const padded = `${base64}${'='.repeat((4 - (base64.length % 4)) % 4)}`.replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(padded);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

// `ready` never resolves when no worker is registered (dev server), so bound the wait.
async function getRegistration() {
  const reg = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((resolve) => setTimeout(() => resolve(null), READY_TIMEOUT_MS)),
  ]);
  if (!reg) throw new Error('The app is still setting up offline support. Reload and try again (push needs the installed/built app).');
  return reg;
}

export async function getCurrentSubscription() {
  if (!isPushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    return (await reg?.pushManager.getSubscription()) || null;
  } catch {
    return null;
  }
}

export const getPushConfig = () => apiGet('/api/notifications/push/config', { timeoutMs: 8000 });

/** Ask permission (must be called from a user gesture), subscribe, register with the server. */
export async function enablePush() {
  if (!isPushSupported()) throw new Error('This browser does not support push notifications.');
  if (needsHomeScreenInstall()) throw new Error('On iPhone/iPad, add Vitalis to your Home Screen first, then enable notifications there.');
  const config = await getPushConfig();
  if (!config?.configured || !config.publicKey) throw new Error('Push notifications are not available on this server yet.');

  const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error(permission === 'denied'
      ? 'Notifications are blocked for this site. Allow them in your browser settings, then try again.'
      : 'Notification permission was dismissed.');
  }

  const reg = await getRegistration();
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(config.publicKey),
    });
  }
  await apiPost('/api/notifications/push/subscribe', sub.toJSON());
  return sub;
}

/** Remove this device from the server and from the browser. */
export async function disablePush() {
  const sub = await getCurrentSubscription();
  if (!sub) return;
  try {
    await apiPost('/api/notifications/push/unsubscribe', { endpoint: sub.endpoint }, { skipAuthRedirect: true });
  } finally {
    await sub.unsubscribe().catch(() => {});
  }
}

/**
 * Refresh this device's registration for the signed-in account. Idempotent. Also
 * re-assigns a shared device to the current account after an account switch.
 */
export async function syncPushSubscription() {
  if (!isPushSupported() || Notification.permission !== 'granted') return;
  const sub = await getCurrentSubscription();
  if (!sub) return;
  await apiPost('/api/notifications/push/subscribe', sub.toJSON(), { skipAuthRedirect: true, timeoutMs: 8000 });
}

/**
 * On logout: stop this device receiving the account's notifications. The browser keeps
 * its subscription (so the next sign-in re-registers instantly); only the server link
 * to the account is removed. Best-effort — never blocks logout.
 */
export async function detachPushForLogout() {
  try {
    const sub = await getCurrentSubscription();
    if (!sub) return;
    await apiPost('/api/notifications/push/unsubscribe', { endpoint: sub.endpoint }, { skipAuthRedirect: true, timeoutMs: 3000 });
  } catch {
    /* offline or already signed out */
  }
}
