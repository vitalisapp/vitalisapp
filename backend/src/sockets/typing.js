// Typing indicator relay (Socket.IO). Ephemeral: nothing is stored, and no message
// text ever passes through here — only "user X is / is no longer typing to user Y".
//
//   client → server   typing:start { to }     typing:stop { to }
//   server → client   typing:start { from }   typing:stop { from }     (to the recipient's room)
//
// Identity comes from the authenticated socket (socket.data.userId), never from the
// payload. A user may only signal someone they are friends with (same rule as the chat
// list), and each socket is rate limited. Invalid or unauthorized events are dropped
// silently so the channel can't be used to probe who is a friend.

// Defaults; every value can be overridden per registerTyping() call (see `options`).
const RATE_WINDOW_MS = 10 * 1000;
const RATE_MAX = 20; // events per window per socket (a typist emits ~1 per 4s)
const FRIEND_TTL_MS = 60 * 1000;
const NOT_FRIEND_TTL_MS = 10 * 1000;
const MAX_FRIEND_CACHE = 200;

// One registry per Server: "me>peer" -> ids of the sockets (tabs) currently typing.
// A stop is only relayed when the LAST typing tab stops, so a second tab that is still
// typing is never cut off by the first one going quiet.
const registries = new WeakMap();
const registryFor = (io) => {
  let r = registries.get(io);
  if (!r) { r = new Map(); registries.set(io, r); }
  return r;
};
const posInt = (v, fallback) => (Number.isFinite(v) && v > 0 ? v : fallback);

/** @param {unknown} v @returns {string|null} canonical positive-integer id */
function parseUserId(v) {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const s = String(v);
  return /^[1-9]\d{0,9}$/.test(s) ? s : null;
}

async function defaultIsFriend(a, b) {
  const { getFriendStatus } = require('../services/messenger.service');
  return (await getFriendStatus(a, b)) === 'friends';
}

/**
 * Attach typing handlers to one authenticated-or-not socket. Events before the
 * connection is verified (socket.data.userId unset) are ignored.
 * @param {import('socket.io').Server} io
 * @param {import('socket.io').Socket} socket
 * @param {{ isFriend?: (a: string, b: string) => Promise<boolean>, now?: () => number,
 *   rateMax?: number, rateWindowMs?: number, friendTtlMs?: number, notFriendTtlMs?: number }} [options]
 */
function registerTyping(io, socket, options = {}) {
  const { isFriend = defaultIsFriend, now = Date.now } = options;
  const rateMax = posInt(options.rateMax, RATE_MAX);
  const rateWindowMs = posInt(options.rateWindowMs, RATE_WINDOW_MS);
  const friendTtlMs = posInt(options.friendTtlMs, FRIEND_TTL_MS);
  const notFriendTtlMs = posInt(options.notFriendTtlMs, NOT_FRIEND_TTL_MS);
  const registry = registryFor(io);
  const typingTo = new Set(); // peers this socket has told "typing" (to clear on disconnect)
  const friendCache = new Map(); // peerId -> { ok, until }
  let windowStart = now();
  let windowCount = 0;

  const allowed = () => {
    const t = now();
    if (t - windowStart >= rateWindowMs) { windowStart = t; windowCount = 0; }
    windowCount += 1;
    return windowCount <= rateMax;
  };

  async function mayTypeTo(me, peer) {
    const t = now();
    const hit = friendCache.get(peer);
    if (hit && hit.until > t) return hit.ok;
    let ok = false;
    try { ok = Boolean(await isFriend(me, peer)); } catch { ok = false; }
    if (friendCache.size >= MAX_FRIEND_CACHE) friendCache.delete(friendCache.keys().next().value);
    friendCache.set(peer, { ok, until: t + (ok ? friendTtlMs : notFriendTtlMs) });
    return ok;
  }

  /** Drop this socket from "me>peer"; true when no tab of mine is typing to them any more. */
  function releaseTab(key) {
    const tabs = registry.get(key);
    if (!tabs) return true;
    tabs.delete(socket.id);
    if (tabs.size > 0) return false;
    registry.delete(key);
    return true;
  }

  const handle = (typing) => async (payload) => {
    try {
      const me = socket.data.userId;
      if (!me) return; // not verified yet / revoked
      const peer = parseUserId(payload && payload.to);
      if (!peer || peer === String(me)) return;
      if (!allowed()) return;
      const key = `${me}>${peer}`;
      if (typing) {
        if (!(await mayTypeTo(String(me), peer))) return;
        typingTo.add(peer);
        let tabs = registry.get(key);
        if (!tabs) { tabs = new Set(); registry.set(key, tabs); }
        tabs.add(socket.id);
        io.to(peer).emit('typing:start', { from: String(me) }); // every refresh keeps the peer's expiry alive
      } else {
        // Only someone we were typing to can receive a stop from us (no probing strangers).
        if (!typingTo.delete(peer)) return;
        if (!releaseTab(key)) return; // another tab of mine is still typing to them
        io.to(peer).emit('typing:stop', { from: String(me) });
      }
    } catch {
      /* typing is best-effort; never surface errors to the client */
    }
  };

  socket.on('typing:start', handle(true));
  socket.on('typing:stop', handle(false));

  // Tab closed / network lost: tell peers right away instead of waiting for their expiry timer.
  socket.on('disconnect', () => {
    const me = socket.data.userId;
    if (!me) return;
    for (const peer of typingTo) {
      if (releaseTab(`${me}>${peer}`)) io.to(peer).emit('typing:stop', { from: String(me) });
    }
    typingTo.clear();
  });
}

module.exports = { registerTyping, parseUserId, RATE_MAX, RATE_WINDOW_MS };
