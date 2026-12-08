import { io } from 'socket.io-client';
import { SOCKET_URL } from '../app/config/env.js';
import { setRealtime } from './connectionState.js';

/** @typedef {import('socket.io-client').Socket} Socket */
let socket = null;
let refCount = 0;
let onlineHandler = null;
let lastJoinKey = null;

/** @returns {Socket} */
export function getSocket() {
  if (!socket) {
    // '' would break path resolution: undefined keeps same-origin via Vite proxy.
    socket = io(SOCKET_URL || undefined, {
      withCredentials: true,
      autoConnect: false,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 15000,
      randomizationFactor: 0.5,
      timeout: 10000,
    });
    // No toasts from here: a stale-sid 400 after a backend restart re-handshakes alone. The
    // shared connection state drives ONE subtle banner (NetworkStatus), debounced there.
    socket.on('connect', () => setRealtime('connected'));
    socket.on('connect_error', () => { if (refCount > 0) setRealtime('reconnecting'); });
    socket.on('error', () => {});
    socket.io.on('reconnect_attempt', () => setRealtime('reconnecting'));
    // Attempts exhausted: stop claiming we're reconnecting. Missed items are recovered by the
    // existing notification/message sync when the screen next loads or the device is back online.
    socket.io.on('reconnect_failed', () => setRealtime('idle'));
    socket.on('disconnect', (reason) => {
      lastJoinKey = null;
      // 'io client disconnect' (we left) and 'io server disconnect' (server ended it) don't retry.
      setRealtime(reason === 'io client disconnect' || reason === 'io server disconnect' ? 'idle' : 'reconnecting');
    });
    // The server verified (token_version in the DB) that this session was revoked / signed out
    // elsewhere: take the same path as an HTTP session-loss 401 → useAuth clears the session.
    // Deliberately NOT wired to the handshake `unauthorized` event: that also fires when only
    // the websocket handshake lacked the cookie while REST still works.
    socket.on('session_revoked', () => {
      try { window.dispatchEvent(new CustomEvent('vitalis:unauthorized')); } catch { /* noop */ }
    });
    if (typeof window !== 'undefined' && !onlineHandler) {
      onlineHandler = () => {
        try { if (refCount > 0 && socket && !socket.connected) socket.connect(); } catch { /* noop */ }
      };
      window.addEventListener('online', onlineHandler);
    }
  }
  return socket;
}

// Connects only while an authenticated screen needs it.
/** @returns {Socket} */
export function acquireSocket() {
  const s = getSocket();
  refCount += 1;
  if (!s.connected) {
    try { s.connect(); } catch { /* offline — retries handle it */ }
  }
  return s;
}

export function releaseSocket() {
  refCount = Math.max(0, refCount - 1);
  if (refCount === 0 && socket?.connected) {
    try { socket.disconnect(); } catch { /* noop */ }
  }
}

// Dedupes repeat joins (StrictMode + shared singleton emit per screen).
/** @param {string | number | null | undefined} userId @returns {boolean} */
export function joinUserRoom(userId) {
  if (userId == null) return false;
  const s = getSocket();
  const key = `${s.id || 'connecting'}:${userId}`;
  if (lastJoinKey === key) return false;
  lastJoinKey = key;
  try {
    s.emit('join-room', userId);
  } catch {
    lastJoinKey = null;
    return false;
  }
  return true;
}

export function disconnectSocket() {
  refCount = 0;
  lastJoinKey = null;
  if (typeof window !== 'undefined' && onlineHandler) {
    try { window.removeEventListener('online', onlineHandler); } catch { /* noop */ }
    onlineHandler = null;
  }
  if (socket) {
    try {
      socket.removeAllListeners();
      socket.disconnect();
    } catch { /* noop */ }
    socket = null;
  }
}

export default getSocket;
