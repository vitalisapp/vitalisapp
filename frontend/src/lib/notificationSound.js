// Notification alert sound — a non-blocking enhancement on top of the existing
// notification stream. It never throws, never touches notification data/UI and
// never queues anything: if a sound can't play right now, it is simply dropped.
//
// Rules (see play()):
//   • only for genuinely NEW live notifications (history/refetch never reaches here)
//   • silent for the user's own confirmations (source 'task' / 'client')
//   • silent when the user muted sound on this device
//   • one sound per notification id (bounded memory) and per tab group
//   • every eligible notification gets its OWN sound: 3 arrive → 3 sounds, played
//     one after another (never overlapping); at most MAX_QUEUE wait their turn
//   • never before the first user gesture (browser autoplay policy) and never
//     replayed afterwards
//   • unread notifications already waiting when the app opens are announced ONCE
//     per device (announceUnread): remembered by id, so refresh/next login is quiet
//
// Everything environment-specific (Audio, storage, BroadcastChannel, clock) is
// injected so the rules are unit-tested without a browser.

/** Single constant: swap the file here (e.g. to an .mp3) and nothing else changes. */
export const NOTIFICATION_SOUND_PATH = 'sounds/notification.wav';
export const DEFAULT_VOLUME = 0.4;
/** Sources created by the user's own action — they get a toast/badge but no beep. */
export const SILENT_SOURCES = new Set(['task', 'client']);

const SOUND_GAP_MS = 1600;        // audible part of the clip is ~1.5 s: next sound starts after it
const MAX_QUEUE = 5;              // pending sounds; a flood never beeps for minutes
const TEXT_DEDUPE_MS = 3000;      // fallback key (no id): identical text within this window
const MAX_REMEMBERED = 50;        // bounded dedupe memory
const CHANNEL_NAME = 'vitalis-notification-sound';
const MUTE_KEY_PREFIX = 'vitalis:notification-sound:muted:';
const ANNOUNCED_KEY_PREFIX = 'vitalis:notification-sound:announced:';
const MAX_ANNOUNCED = 200;        // ids remembered per user on this device

/** Remember at most MAX_REMEMBERED keys (oldest dropped first). */
function remember(map, key, value) {
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  while (map.size > MAX_REMEMBERED) map.delete(map.keys().next().value);
}

/** Stable identity of a live notification, scoped to the user. */
export function notificationKey(userId, n) {
  if (n && n.id != null) return `${userId}:id:${n.id}`;
  return `${userId}:tx:${String(n?.category || '')}|${String(n?.type || '')}|${String(n?.message || '')}`;
}

/** Why a sound is never wanted for this payload (null = eligible). Pure. */
export function ineligibleReason(n) {
  if (!n || typeof n !== 'object' || !String(n.message || '').trim()) return 'invalid';
  if (SILENT_SOURCES.has(String(n.source || '').toLowerCase())) return 'self';
  return null;
}

/**
 * @param {{
 *   audioUrl?: string,
 *   volume?: number,
 *   createAudio?: (url: string) => any,
 *   storage?: { getItem(k: string): string | null, setItem(k: string, v: string): void, removeItem(k: string): void } | null,
 *   createChannel?: (name: string) => any,
 *   now?: () => number,
 *   sleep?: (ms: number) => Promise<void>,
 *   jitterMs?: () => number,
 *   hasUserActivation?: () => boolean,
 * }} [deps]
 */
export function createNotificationSound(deps = {}) {
  const hasWindow = typeof window !== 'undefined';
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const audioUrl = deps.audioUrl ?? `${base}${NOTIFICATION_SOUND_PATH}`;
  const volume = deps.volume ?? DEFAULT_VOLUME;
  const now = deps.now ?? (() => Date.now());
  const sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const jitterMs = deps.jitterMs ?? (() => Math.floor(Math.random() * 50));
  const createAudio = deps.createAudio
    ?? ((url) => (typeof Audio === 'undefined' ? null : new Audio(url)));
  const storage = deps.storage !== undefined
    ? deps.storage
    : (() => { try { return hasWindow ? window.localStorage : null; } catch { return null; } })();
  const hasUserActivation = deps.hasUserActivation
    ?? (() => (typeof navigator !== 'undefined' && navigator.userActivation?.hasBeenActive === true));

  let audio = null;            // one reused element, created lazily (no request before it is needed)
  let unlocked = false;        // true after a gesture-driven unlock succeeded
  const queue = [];            // waiting sounds (resolvers), played strictly one at a time
  let draining = false;
  const seen = new Map();      // key -> time first seen   (bounded)
  const claimed = new Map();   // key -> true, claimed by another tab (bounded)
  let channel = null;
  let channelTried = false;
  let armed = false;
  const GESTURES = ['pointerdown', 'keydown', 'touchend'];

  function getAudio() {
    if (audio) return audio;
    try {
      audio = createAudio(audioUrl);
      if (audio) {
        audio.preload = 'auto';
        audio.volume = volume;
      }
    } catch { audio = null; }
    return audio;
  }

  function getChannel() {
    if (channelTried) return channel;
    channelTried = true;
    try {
      const make = deps.createChannel
        ?? (typeof BroadcastChannel === 'undefined' ? null : (name) => new BroadcastChannel(name));
      channel = make ? make(CHANNEL_NAME) : null;
      if (channel) {
        channel.onmessage = (e) => {
          const key = e?.data?.key;
          if (typeof key === 'string') remember(claimed, key, true);
        };
      }
    } catch { channel = null; }
    return channel;
  }

  // ── mute (per device, per user) ───────────────────────────────────────────
  function isMuted(userId) {
    if (userId == null) return true; // never sound without a known user
    try { return storage?.getItem(MUTE_KEY_PREFIX + userId) === '1'; } catch { return false; }
  }
  function setMuted(userId, muted) {
    if (userId == null) return;
    try {
      if (muted) storage?.setItem(MUTE_KEY_PREFIX + userId, '1');
      else storage?.removeItem(MUTE_KEY_PREFIX + userId);
    } catch { /* storage unavailable: setting just won't persist */ }
  }

  // ── announced ids (per device, per user, bounded) ─────────────────────────
  function loadAnnounced(userId) {
    try {
      const raw = storage?.getItem(ANNOUNCED_KEY_PREFIX + userId);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch { return new Set(); }
  }
  function markAnnounced(userId, ids) {
    if (userId == null || !ids.length) return;
    try {
      const set = loadAnnounced(userId);
      for (const id of ids) { set.delete(id); set.add(id); }
      const list = [...set].slice(-MAX_ANNOUNCED);
      storage?.setItem(ANNOUNCED_KEY_PREFIX + userId, JSON.stringify(list));
    } catch { /* storage unavailable: worst case an unread is announced again */ }
  }

  // ── autoplay unlock ────────────────────────────────────────────────────────
  // Browsers only allow audio after a user gesture. On the first gesture we
  // play the clip silently once (works on iOS/Safari too), then rewind.
  async function unlock() {
    if (unlocked) return true;
    const a = getAudio();
    if (!a) return false;
    try {
      a.muted = true;
      await a.play();
      a.pause();
      a.currentTime = 0;
      a.muted = false;
      unlocked = true;
      return true;
    } catch {
      try { a.muted = false; } catch { /* noop */ }
      return false; // not allowed yet — try again on the next gesture
    }
  }

  function onGesture() {
    unlock().then((ok) => { if (ok) disarm(); }).catch(() => {});
  }
  /** Start of a session: join the tab channel and listen for the first user gesture. Safe to call repeatedly. */
  function arm() {
    // Join the cross-tab channel as soon as the session starts, so a claim made
    // by another tab is heard even if this tab has not received an event yet.
    getChannel();
    if (armed || !hasWindow || unlocked) return;
    armed = true;
    for (const ev of GESTURES) window.addEventListener(ev, onGesture, { passive: true });
  }
  function disarm() {
    if (!armed || !hasWindow) return;
    armed = false;
    for (const ev of GESTURES) window.removeEventListener(ev, onGesture);
  }

  async function playNow() {
    const a = getAudio();
    if (!a) return 'unsupported';
    try {
      a.pause();
      a.currentTime = 0;
      a.volume = volume;
      await a.play();
      return 'played';
    } catch {
      // Autoplay blocked / decode failure: drop it, re-arm for the next gesture, no retry loop.
      unlocked = false;
      arm();
      return 'blocked';
    }
  }

  function flushQueue(reason) {
    while (queue.length) queue.shift()(reason);
  }

  /** Play queued sounds one after another; a failure drops the rest (no retry loop). */
  async function drain() {
    if (draining) return;
    draining = true;
    try {
      while (queue.length) {
        const resolve = queue.shift();
        const result = await playNow();
        resolve(result);
        if (result !== 'played') { flushQueue('dropped'); break; }
        await sleep(SOUND_GAP_MS);
      }
    } finally {
      draining = false;
    }
  }

  function enqueue() {
    return new Promise((resolve) => {
      if (queue.length >= MAX_QUEUE) { resolve('queue-full'); return; }
      queue.push(resolve);
      drain().catch(() => {});
    });
  }

  /**
   * Called once per live notification event. Resolves to a short reason string
   * (handy for tests/debugging); it NEVER rejects.
   * @param {any} n  SSE payload { id?, message, type, category, source? }
   * @param {string|number|null} userId  the authenticated user
   */
  async function play(n, userId) {
    try {
      const why = ineligibleReason(n);
      if (why === 'invalid') return why;
      // A live notification counts as already announced, so the list refetch that
      // follows it can never announce it a second time.
      if (n.id != null && userId != null) markAnnounced(userId, [n.id]);
      if (why) return why;
      if (userId == null) return 'no-user';
      if (isMuted(userId)) return 'muted';

      const t = now();
      const key = notificationKey(userId, n);
      const prev = seen.get(key);
      const isIdKey = n.id != null;
      if (prev !== undefined && (isIdKey || t - prev < TEXT_DEDUPE_MS)) return 'duplicate';
      remember(seen, key, t);

      if (!unlocked && !hasUserActivation()) return 'locked'; // dropped, never replayed

      // Cross-tab: a short random delay lets the first tab announce its claim.
      const ch = getChannel();
      if (ch) {
        const wait = jitterMs();
        if (wait > 0) await new Promise((r) => setTimeout(r, wait));
        if (claimed.has(key)) return 'other-tab';
        remember(claimed, key, true);
        try { ch.postMessage({ key }); } catch { /* channel closed */ }
      }
      return await enqueue();
    } catch {
      return 'failed';
    }
  }

  /**
   * Notifications that were already unread when this device loaded the list
   * (e.g. you logged in, or got them while the app was closed). One sound each,
   * once per device: they are remembered by id, so refresh / next login is quiet.
   * Needs a prior user gesture; if sound is locked they are kept for a later load.
   * @param {Array<any>} rows  GET /api/notifications/:id → notifications
   * @param {string|number|null} userId
   */
  async function announceUnread(rows, userId) {
    try {
      if (userId == null || !Array.isArray(rows)) return 'no-user';
      const fresh = rows
        .filter((r) => r && r.id != null && !r.is_read)
        // Old self-logged meal confirmations were stored before `source` existed
        // (NUTRITION, no source). Reminders always carry a source, so this is safe.
        .filter((r) => !(String(r.category || '').toUpperCase() === 'NUTRITION' && !r.source))
        .filter((r) => !loadAnnounced(userId).has(r.id))
        .sort((a, b) => a.id - b.id);              // oldest first, like they arrived
      if (!fresh.length) return 'none';
      if (isMuted(userId)) {                        // muted: never surprise them after un-muting
        markAnnounced(userId, fresh.map((r) => r.id));
        return 'muted';
      }
      if (!unlocked && !hasUserActivation()) return 'locked'; // keep for a later load
      markAnnounced(userId, fresh.map((r) => r.id)); // remembered even beyond the sound cap
      const results = await Promise.all(fresh.map((r) => play(r, userId)));
      return results.filter((x) => x === 'played').length > 0 ? 'played' : results[0] || 'none';
    } catch { return 'failed'; }
  }

  /** User-initiated preview (e.g. when turning sound back on). Counts as a gesture. */
  async function preview() {
    try {
      await unlock();
      return await playNow();
    } catch { return 'failed'; }
  }

  /** Forget per-session state (logout / account switch). Keeps the mute setting. */
  function reset() {
    seen.clear();
    claimed.clear();
    flushQueue('dropped'); // logout / account switch: pending sounds are discarded
  }

  function dispose() {
    disarm();
    reset();
    try { channel?.close?.(); } catch { /* noop */ }
    channel = null;
    channelTried = false;
    try { audio?.pause?.(); } catch { /* noop */ }
    audio = null;
    unlocked = false;
  }

  return { play, announceUnread, preview, arm, disarm, unlock, reset, dispose, isMuted, setMuted };
}

/** App-wide singleton (one reused audio element, one channel). */
export const notificationSound = createNotificationSound();
