// connectionState.js — one shared picture of "can this app talk to VITALIS right now?".
//
//   online          browser connectivity HINT (navigator.onLine) — a hint, not proof
//   serverReachable false only after repeated real network failures to our API
//   realtime        'idle' | 'connected' | 'reconnecting' (Socket.IO)
//
// apiClient reports every outcome here; NetworkStatus renders ONE calm banner from it, and
// per-request toasts for connectivity failures are suppressed while the banner is up
// (see notifyError). While the server is unreachable a light /api/health probe (growing
// back-off, paused while the tab is hidden) detects recovery, then `vitalis:reconnected`
// fires so screens refetch. Nothing here retries user mutations.
import { create } from 'zustand';
import { API_BASE_URL } from '../app/config/env.js';

const FAILURES_BEFORE_BANNER = 2;
const PROBE_DELAYS_MS = [5000, 10000, 20000, 30000];

export const useConnectionStore = create(() => ({
  online: typeof navigator === 'undefined' ? true : navigator.onLine !== false,
  serverReachable: true,
  realtime: /** @type {'idle' | 'connected' | 'reconnecting'} */ ('idle'),
}));

let failures = 0;
let probeTimer = null;
let probeStep = 0;

const set = (patch) => useConnectionStore.setState(patch);
const get = () => useConnectionStore.getState();

export function reportApiSuccess() {
  failures = 0;
  stopProbe();
  if (!get().serverReachable) {
    set({ serverReachable: true });
    try { window.dispatchEvent(new CustomEvent('vitalis:reconnected')); } catch { /* noop */ }
  }
}

/** Called for fetch-level failures (no HTTP response) and 502/503/504 from the API/proxy. */
export function reportApiUnreachable() {
  failures += 1;
  if (failures >= FAILURES_BEFORE_BANNER && get().serverReachable) {
    set({ serverReachable: false });
    probeStep = 0;
    scheduleProbe();
  }
}

export function setBrowserOnline(online) {
  set({ online });
  if (online && !get().serverReachable) {
    // Link is back: check the server now instead of waiting out the back-off.
    stopProbe();
    probeStep = 0;
    runProbe();
  }
}

/** "Retry now" button: probe immediately instead of waiting out the back-off. */
export function retryConnectionNow() {
  if (get().serverReachable) return;
  stopProbe();
  probeStep = 0;
  runProbe();
}

export function setRealtime(state) {
  if (get().realtime !== state) set({ realtime: state });
}

function stopProbe() {
  if (probeTimer) { clearTimeout(probeTimer); probeTimer = null; }
}

function scheduleProbe() {
  stopProbe();
  const delay = PROBE_DELAYS_MS[Math.min(probeStep, PROBE_DELAYS_MS.length - 1)];
  probeTimer = setTimeout(runProbe, delay);
  try { /** @type {any} */ (probeTimer)?.unref?.(); } catch { /* noop */ }
}

async function runProbe() {
  probeTimer = null;
  if (get().serverReachable) return;
  // Don't poll from a background tab; resume when it becomes visible.
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
    const onVisible = () => {
      document.removeEventListener('visibilitychange', onVisible);
      if (!get().serverReachable) runProbe();
    };
    document.addEventListener('visibilitychange', onVisible);
    return;
  }
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`, { signal: ctrl.signal, cache: 'no-store', credentials: 'omit' });
    if (res.ok) { reportApiSuccess(); return; }
  } catch { /* still down */ } finally { clearTimeout(t); }
  probeStep += 1;
  scheduleProbe();
}

if (typeof window !== 'undefined') {
  window.addEventListener('offline', () => setBrowserOnline(false));
  window.addEventListener('online', () => setBrowserOnline(true));
}

/** Test hook. */
export function __resetConnectionState() {
  failures = 0; probeStep = 0; stopProbe();
  set({ online: true, serverReachable: true, realtime: 'idle' });
}
