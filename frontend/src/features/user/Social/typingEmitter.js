// Pure typing-signal lifecycle (no React, no socket import) so the timing rules are unit-testable.
//
// Sender side:  first keystroke -> `typing:start` immediately; further keystrokes send nothing
//               except a refresh every HEARTBEAT_MS; IDLE_MS of silence, an emptied input,
//               a send, or a conversation switch -> `typing:stop`.
// Receiver side expires an indicator after PEER_EXPIRY_MS without a refresh, so a lost
// stop event can never leave it stuck on screen (must stay > HEARTBEAT_MS).

// Defaults. Every value can be overridden through the `timing` option.
export const TYPING_IDLE_MS = 2500;
export const TYPING_HEARTBEAT_MS = 4000;
export const PEER_EXPIRY_MS = 6500;

/**
 * Sanitize overrides: positive numbers only, and the receiver expiry is always kept
 * above the heartbeat (otherwise the indicator would flicker off between refreshes).
 * @param {{ idleMs?: number, heartbeatMs?: number, peerExpiryMs?: number }} [t]
 */
export function resolveTypingTiming(t = {}) {
  const pos = (v, d) => (Number.isFinite(v) && v > 0 ? v : d);
  const idleMs = pos(t.idleMs, TYPING_IDLE_MS);
  const heartbeatMs = pos(t.heartbeatMs, TYPING_HEARTBEAT_MS);
  const peerExpiryMs = Math.max(pos(t.peerExpiryMs, PEER_EXPIRY_MS), heartbeatMs + 1000);
  return { idleMs, heartbeatMs, peerExpiryMs };
}

/**
 * @param {(event: 'typing:start'|'typing:stop', peerId: string) => void} send
 * @param {{ now?: () => number, setTimer?: typeof setTimeout, clearTimer?: typeof clearTimeout,
 *   timing?: { idleMs?: number, heartbeatMs?: number } }} [options]
 */
export function createTypingEmitter(send, { now = Date.now, setTimer = setTimeout, clearTimer = clearTimeout, timing } = {}) {
  const { idleMs, heartbeatMs } = resolveTypingTiming(timing);
  let activePeer = null;
  let lastStart = 0;
  let timer = null;

  const clear = () => { if (timer !== null) { clearTimer(timer); timer = null; } };

  function stop() {
    clear();
    if (activePeer !== null) {
      const peer = activePeer;
      activePeer = null;
      send('typing:stop', peer);
    }
  }

  return {
    /** Call on every input change. `hasText` = the trimmed input is non-empty. */
    input(peerId, hasText) {
      if (peerId == null || !hasText) { stop(); return; }
      const peer = String(peerId);
      if (activePeer !== null && activePeer !== peer) stop();
      const t = now();
      if (activePeer === null || t - lastStart >= heartbeatMs) {
        send('typing:start', peer);
        activePeer = peer;
        lastStart = t;
      }
      clear();
      timer = setTimer(stop, idleMs);
    },
    /** Send a stop now if we were typing (send, conversation switch, unmount). */
    stop,
    /** Connection dropped: the server already told the peer; just forget local state. */
    reset() { clear(); activePeer = null; },
  };
}
