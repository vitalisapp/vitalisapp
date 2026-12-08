import { useEffect, useMemo, useRef, useState } from 'react';
import { createTypingEmitter, resolveTypingTiming } from '../typingEmitter.js';

const EMPTY = new Set();

/**
 * Typing indicators for the messenger, over the existing shared socket.
 *  - Sender: sends typing:start / typing:stop for `contactId` as `inputValue` changes (throttled, see typingEmitter).
 *  - Receiver: tracks which contacts are typing to us (any contact, so the conversation list can show it too).
 *    Each indicator expires on its own if a stop is missed, and everything clears on unmount / disconnect.
 *
 * @param {{ socketRef: { current: import('socket.io-client').Socket | null }, contactId: string|number|null|undefined,
 *   inputValue: string, timing?: { idleMs?: number, heartbeatMs?: number, peerExpiryMs?: number } }} p
 * @returns {{ typingIds: Set<string>, peerTyping: boolean }} peerTyping = the OPEN conversation's contact is typing
 */
export function useTypingIndicator({ socketRef, contactId, inputValue, timing }) {
  const [typingIds, setTypingIds] = useState(EMPTY);
  const emitterRef = useRef(null);
  const contactRef = useRef(null);
  // Primitives, so passing a new `timing` object each render does not restart the effects.
  const { idleMs, heartbeatMs, peerExpiryMs } = resolveTypingTiming(timing);

  // One emitter per mounted panel; always sends through the current shared socket.
  useEffect(() => {
    const emitter = createTypingEmitter((event, peer) => {
      const s = socketRef.current;
      if (s?.connected) s.emit(event, { to: peer });
    }, { timing: { idleMs, heartbeatMs } });
    emitterRef.current = emitter;
    return () => { emitter.stop(); emitterRef.current = null; };
  }, [socketRef, idleMs, heartbeatMs]);

  // Switching conversation: end the old one and do not carry the typing state over.
  useEffect(() => {
    contactRef.current = contactId ?? null;
    return () => emitterRef.current?.stop();
  }, [contactId]);

  // Sender: text changed (empty/whitespace, or a send that cleared the box, stops at once).
  useEffect(() => {
    emitterRef.current?.input(contactRef.current, inputValue.trim().length > 0);
  }, [inputValue]);

  // Receiver: one expiry timer per typing contact, so a lost stop cannot leave a dot stuck.
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return undefined;
    const timers = new Map(); // peerId -> timeout
    const set = (peer, on) => setTypingIds((prev) => {
      if (prev.has(peer) === on) return prev; // repeats cause no re-render
      const next = new Set(prev);
      if (on) next.add(peer); else next.delete(peer);
      return next.size ? next : EMPTY;
    });
    const clearTimer = (peer) => { clearTimeout(timers.get(peer)); timers.delete(peer); };

    const onStart = (e) => {
      if (e?.from == null) return;
      const peer = String(e.from);
      set(peer, true);
      clearTimer(peer);
      timers.set(peer, setTimeout(() => { timers.delete(peer); set(peer, false); }, peerExpiryMs));
    };
    const onStop = (e) => {
      if (e?.from == null) return;
      const peer = String(e.from);
      clearTimer(peer);
      set(peer, false);
    };
    const onDisconnect = () => {
      for (const peer of [...timers.keys()]) clearTimer(peer);
      setTypingIds(EMPTY);
      emitterRef.current?.reset();
    };

    socket.on('typing:start', onStart);
    socket.on('typing:stop', onStop);
    socket.on('disconnect', onDisconnect);
    return () => {
      socket.off('typing:start', onStart);
      socket.off('typing:stop', onStop);
      socket.off('disconnect', onDisconnect);
      for (const peer of [...timers.keys()]) clearTimer(peer);
      setTypingIds(EMPTY);
    };
  }, [socketRef, peerExpiryMs]);

  // Derived from the OPEN contact id, so a late event for another chat can never show here.
  const peerTyping = contactId != null && typingIds.has(String(contactId));
  return useMemo(() => ({ typingIds, peerTyping }), [typingIds, peerTyping]);
}

export default useTypingIndicator;
