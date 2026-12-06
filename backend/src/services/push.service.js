// Web Push delivery infrastructure (standards-based, VAPID, `web-push` library).
//
// Knows NOTHING about which notifications deserve a push — that is
// notificationDispatch.service.js. This file only: validates + stores device
// subscriptions, sends one payload to a user's devices, and keeps the
// subscription table healthy (expired → removed, flaky → deactivated).
//
// Env (never hard-coded, never logged):
//   VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY  generate once with `npm run push:keys`
//   VAPID_SUBJECT                         mailto: or https: contact (falls back to FRONTEND_URL)
//   PUSH_ENDPOINT_ALLOWLIST               optional extra host suffixes, comma separated
const crypto = require('crypto');
const PushSubscriptionRepo = require('../repositories/PushSubscriptionRepo');
const PushDeliveryRepo = require('../repositories/PushDeliveryRepo');
const { isMissingSchema } = require('../repositories/_helpers');
const { AppError } = require('../utils/errors');

const MAX_SUBSCRIPTIONS_PER_USER = 10;
const MAX_ATTEMPTS = 3; // 1 try + 2 retries, temporary failures only
const RETRY_DELAYS_MS = [1000, 3000];
const DEACTIVATE_AFTER_FAILURES = 5;

// Push services only. A user-submitted endpoint is a URL our server will POST to, so
// anything else (internal hosts, IPs, other ports) would be server-side request forgery.
const ALLOWED_HOST_SUFFIXES = [
  'fcm.googleapis.com', // Chrome, Edge, Brave, Samsung Internet, Opera (Android + desktop)
  'push.services.mozilla.com', // Firefox
  'notify.windows.com', // Edge/Windows (WNS)
  'push.apple.com', // Safari / iOS & iPadOS Home Screen web apps
];

let webpush = null;
let configured = null; // null = not evaluated yet

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function vapidSubject() {
  const explicit = String(process.env.VAPID_SUBJECT || '').trim();
  if (/^(mailto:|https:\/\/)/i.test(explicit)) return explicit;
  const front = String(process.env.FRONTEND_URL || '').trim();
  return /^https:\/\//i.test(front) ? front : null;
}

/** True when VAPID keys + subject are present. Without them push is simply off. */
function isConfigured() {
  if (configured !== null) return configured;
  const pub = String(process.env.VAPID_PUBLIC_KEY || '').trim();
  const priv = String(process.env.VAPID_PRIVATE_KEY || '').trim();
  const subject = vapidSubject();
  if (!pub || !priv || !subject) { configured = false; return false; }
  try {
    webpush = require('web-push');
    webpush.setVapidDetails(subject, pub, priv);
    configured = true;
  } catch (e) {
    console.warn('[push] VAPID configuration rejected — push disabled:', e.message);
    configured = false;
  }
  return configured;
}

/** Test hook: forget the cached configuration (and optionally inject a sender). */
function _reset(sender) {
  configured = sender ? true : null;
  webpush = sender || null;
}

function publicKey() {
  return isConfigured() ? String(process.env.VAPID_PUBLIC_KEY).trim() : null;
}

function allowedSuffixes() {
  const extra = String(process.env.PUSH_ENDPOINT_ALLOWLIST || '')
    .split(',').map((s) => s.trim().toLowerCase()).filter((s) => /^[a-z0-9.-]+$/.test(s));
  return [...ALLOWED_HOST_SUFFIXES, ...extra];
}

/** https only, default port, no credentials, and a host that belongs to a known push service. */
function isAllowedEndpoint(endpoint) {
  if (typeof endpoint !== 'string' || endpoint.length > 1024) return false;
  let u;
  try { u = new URL(endpoint); } catch { return false; }
  if (u.protocol !== 'https:' || u.port || u.username || u.password) return false;
  const host = u.hostname.toLowerCase();
  if (/^[\d.]+$/.test(host) || host.includes(':')) return false; // IPv4 / IPv6 literals
  return allowedSuffixes().some((s) => host === s || host.endsWith(`.${s}`));
}

const endpointHash = (endpoint) => crypto.createHash('sha256').update(endpoint).digest('hex');

// ── Subscription storage ────────────────────────────────────────────────────

/**
 * Register (or refresh) a device. The endpoint is globally unique: re-registering
 * the same device is idempotent, and a device that signs into another account is
 * re-assigned to that account — so it can never keep receiving the previous
 * account's notifications.
 */
async function saveSubscription(userId, sub, userAgent = null) {
  if (!isAllowedEndpoint(sub?.endpoint)) throw new AppError('That push endpoint is not supported.', 400, 'INVALID_PUSH_ENDPOINT');
  const ua = userAgent ? String(userAgent).slice(0, 255) : null;
  try {
    await PushSubscriptionRepo.upsertForUser(
      { userId, endpointHash: endpointHash(sub.endpoint), endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, userAgent: ua },
      MAX_SUBSCRIPTIONS_PER_USER
    );
  } catch (e) {
    if (isMissingSchema(e)) throw new AppError('Push notifications need the notifications_push migration — run npm run db:migrate', 503, 'NEEDS_MIGRATION');
    throw e;
  }
  return { subscribed: true };
}

/** Remove one of the caller's own devices. Returns whether a row existed. */
async function removeSubscription(userId, endpoint) {
  if (typeof endpoint !== 'string' || !endpoint) return false;
  try {
    return await PushSubscriptionRepo.deleteOwnedByHash(endpointHash(endpoint), userId);
  } catch (e) {
    if (isMissingSchema(e)) return false;
    throw e;
  }
}

async function listActive(userId) {
  try {
    return await PushSubscriptionRepo.listActive(userId);
  } catch (e) {
    if (isMissingSchema(e)) return [];
    throw e;
  }
}

/** Whether this exact browser endpoint is registered for this user (used to reconcile the UI). */
async function hasSubscription(userId, endpoint) {
  if (typeof endpoint !== 'string' || !endpoint) return false;
  try {
    return await PushSubscriptionRepo.isActive(endpointHash(endpoint), userId);
  } catch (e) {
    if (isMissingSchema(e)) return false;
    throw e;
  }
}

async function countActive(userId) {
  return (await listActive(userId)).length;
}

// ── Delivery ────────────────────────────────────────────────────────────────

/** Outcome of one sendNotification call: 'sent' | 'expired' (gone for good) | 'failed'. */
async function sendWithRetry(sub, body, options) {
  const target = { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } };
  let lastStatus = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      await webpush.sendNotification(target, body, options);
      return { status: 'sent', attempts: attempt, httpStatus: 201 };
    } catch (err) {
      lastStatus = Number(err?.statusCode) || null;
      if (lastStatus === 404 || lastStatus === 410) return { status: 'expired', attempts: attempt, httpStatus: lastStatus };
      // 400/401/403/413 are not temporary (bad payload / VAPID mismatch): retrying cannot help.
      const temporary = lastStatus === null || lastStatus === 429 || lastStatus >= 500;
      if (!temporary || attempt === MAX_ATTEMPTS) return { status: 'failed', attempts: attempt, httpStatus: lastStatus };
      await wait(RETRY_DELAYS_MS[attempt - 1] || 3000);
    }
  }
  return { status: 'failed', attempts: MAX_ATTEMPTS, httpStatus: lastStatus };
}

async function recordOutcomes(notificationId, results) {
  try {
    for (const { sub, outcome } of results) {
      if (outcome.status === 'expired') {
        await PushSubscriptionRepo.deleteById(sub.id);
      } else if (outcome.status === 'sent') {
        await PushSubscriptionRepo.markSuccess(sub.id);
      } else {
        await PushSubscriptionRepo.markFailure(sub.id, DEACTIVATE_AFTER_FAILURES);
      }
      if (notificationId) {
        // 'sent' = accepted by the push service. It is NOT proof the user saw it.
        await PushDeliveryRepo.record({
          notificationId, subscriptionId: sub.id, status: outcome.status,
          attempts: outcome.attempts, httpStatus: outcome.httpStatus,
        });
      }
    }
  } catch (e) {
    if (!isMissingSchema(e)) console.warn('[push] could not record delivery outcome:', e.message);
  }
}

/**
 * Send one payload to every active device of a user. Never throws.
 * @param {number} userId
 * @param {{ id?: number|null, title: string, body: string, url: string, tag?: string, category?: string }} payload
 * @param {{ ttl?: number, urgency?: 'very-low'|'low'|'normal'|'high' }} [opts]
 * @returns {Promise<{ attempted: number, sent: number, expired: number, failed: number }>}
 */
async function sendToUser(userId, payload, opts = {}) {
  const summary = { attempted: 0, sent: 0, expired: 0, failed: 0 };
  if (!isConfigured()) return summary;
  try {
    const subs = await listActive(userId);
    if (!subs.length) return summary;
    const body = JSON.stringify({
      v: 1,
      id: payload.id ?? null,
      title: payload.title,
      body: payload.body,
      url: payload.url,
      tag: payload.tag || (payload.id ? `n-${payload.id}` : undefined),
      category: payload.category || null,
      always: payload.always === true, // show even when the app is visible (test button)
    });
    const options = { TTL: opts.ttl ?? 86400, urgency: opts.urgency || 'normal' };
    const results = await Promise.all(subs.map(async (sub) => ({ sub, outcome: await sendWithRetry(sub, body, options) })));
    for (const { outcome } of results) {
      summary.attempted += 1;
      summary[outcome.status] += 1;
    }
    await recordOutcomes(payload.id ?? null, results);
  } catch (e) {
    console.warn('[push] send failed:', e.message); // message only: never log subscriptions or keys
  }
  return summary;
}

module.exports = {
  isConfigured, publicKey, isAllowedEndpoint, saveSubscription, removeSubscription,
  hasSubscription, countActive, listActive, sendToUser, _reset,
  MAX_SUBSCRIPTIONS_PER_USER, MAX_ATTEMPTS, DEACTIVATE_AFTER_FAILURES,
};
