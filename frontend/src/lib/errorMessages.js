// errorMessages.js — the single place that decides what a failed operation says to a person.
//
// Pure (no React, no fetch) so it is unit-testable and importable from anywhere.
//   errorKind(err)                      → what KIND of failure this is (never shown to users)
//   safeApiMessage({status,code,text})  → the text an ApiError carries as `.message`
//   getUserFriendlyError(err, opts)     → final copy, optionally tuned to the feature (`context`)
//
// Principles
//   * Backend 4xx text is written for end users (validation, "email already registered") → kept.
//   * Everything technical (5xx, network, timeouts, runtime TypeErrors, DOMExceptions, provider
//     errors) is replaced by plain-language copy. Technical detail belongs in the console/logs.
//   * Don't blame the user's internet for a server/provider failure.

export const KIND = Object.freeze({
  CANCELLED: 'cancelled',
  OFFLINE: 'offline',
  NETWORK: 'network', // device looks online but the server could not be reached
  TIMEOUT: 'timeout',
  UNAVAILABLE: 'unavailable', // 502/503/504, DB/provider down
  SESSION: 'session', // signed-in session ended
  AUTH: 'auth', // wrong credentials / password and similar 401s
  FORBIDDEN: 'forbidden',
  NOT_FOUND: 'not_found',
  CONFLICT: 'conflict',
  RATE_LIMIT: 'rate_limit',
  VALIDATION: 'validation',
  MALFORMED: 'malformed', // 2xx but the body was not what the app expects
  SERVER: 'server', // 500
  UNKNOWN: 'unknown',
});

// 401 codes that mean "your session is gone". Other 401s (wrong password...) are NOT session loss.
export const SESSION_CODES = new Set(['UNAUTHORIZED', 'INVALID_SESSION', 'SESSION_REVOKED', 'SESSIONS_REMOVED']);
const AUTH_CODES = new Set(['INVALID_CREDENTIALS', 'INVALID_PASSWORD', 'GOOGLE_AUTH_FAILED', 'GENERIC_FAIL']);
const UNAVAILABLE_CODES = new Set(['UPSTREAM', 'UPSTREAM_ERROR', 'SERVICE_UNAVAILABLE', 'DB_UNAVAILABLE', 'AI_UNAVAILABLE', 'AI_NOT_CONFIGURED', 'SERVER_MISCONFIGURED']);

export const GLOBAL_MESSAGES = Object.freeze({
  [KIND.OFFLINE]: "You're offline. Check your internet connection and try again.",
  [KIND.NETWORK]: 'Unable to connect to VITALIS. Please try again in a moment.',
  [KIND.TIMEOUT]: 'This is taking longer than expected. Please try again.',
  [KIND.UNAVAILABLE]: 'This service is temporarily unavailable. Please try again shortly.',
  [KIND.SESSION]: 'Your session has expired. Please sign in again.',
  [KIND.AUTH]: 'Those details do not match. Please check them and try again.',
  [KIND.FORBIDDEN]: "You don't have permission to do that.",
  [KIND.NOT_FOUND]: "We couldn't find what you were looking for.",
  [KIND.CONFLICT]: 'That conflicts with existing data. Please refresh and try again.',
  [KIND.RATE_LIMIT]: 'Too many requests. Please wait a moment and try again.',
  [KIND.VALIDATION]: 'Please check your input and try again.',
  [KIND.MALFORMED]: 'We received an unexpected response. Please try again.',
  [KIND.SERVER]: 'Something went wrong on our end. Please try again.',
  [KIND.UNKNOWN]: 'Something went wrong. Please try again.',
});

/**
 * Feature copy. `fail` is the default for any failure of that operation; the optional kind keys
 * (unavailable / timeout / ...) refine it. Connectivity kinds `offline` and `network` always use
 * the global copy: they are about the device/link, not the feature.
 */
export const CONTEXT_MESSAGES = Object.freeze({
  dashboard: { fail: 'Unable to load your dashboard. Please try again.' },
  messenger: { fail: 'Your message could not be sent. Tap to retry.', load: 'Unable to load your conversations. Please try again.' },
  jogging: { fail: 'Unable to save your jogging activity. Please try again.' },
  scan: {
    fail: 'We could not analyze your food image. Please try again.',
    unavailable: 'The meal analysis service is currently busy. Please try again shortly.',
    rate_limit: 'The meal analysis service is currently busy. Please try again shortly.',
  },
  coach: {
    fail: 'AI Coach is temporarily unavailable. Please try again shortly.',
    unavailable: 'AI Coach is temporarily unavailable. Please try again shortly.',
    rate_limit: 'AI Coach is busy right now. Please try again shortly.',
  },
  camera: { fail: 'Unable to access your camera. Please check your camera permissions.' },
  food: { fail: 'Your meal could not be saved. Please try again.', load: 'Unable to load your meals. Please try again.' },
  notifications: { fail: 'Unable to load notifications. Please try again.' },
  report: { fail: 'Unable to generate the report. Please try again.' },
  admin: { fail: 'Unable to load this page. Please try again.' },
  plans: { fail: 'Unable to load your plans. Please try again.' },
  profile: { fail: 'Your changes could not be saved. Please try again.' },
  settings: { fail: 'Your settings could not be saved. Please try again.' },
  community: { fail: 'Unable to load the community feed. Please try again.' },
  progress: { fail: 'Unable to load your progress. Please try again.' },
  workout: { fail: 'Unable to save your workout. Please try again.' },
  auth: { fail: 'We could not sign you in right now. Please try again.' },
  upload: { fail: 'Your upload did not go through. Please try again.' },
});

const isObj = (v) => v != null && typeof v === 'object';

/** Duck-typed so this module has no import cycle with apiClient. */
export function isApiError(err) {
  return isObj(err) && err.name === 'ApiError';
}

export function isCancelled(err) {
  return (
    (isObj(err) && (err.code === 'ABORTED' || err.name === 'AbortError')) ||
    (isObj(err) && err.kind === KIND.CANCELLED)
  );
}

/** Classify from the raw facts (used by ApiError construction and by errorKind). */
export function classify({ status = 0, code = null } = {}) {
  const c = code || '';
  if (c === 'ABORTED') return KIND.CANCELLED;
  if (c === 'OFFLINE') return KIND.OFFLINE;
  if (c === 'NETWORK') return KIND.NETWORK;
  if (c === 'TIMEOUT' || c === 'UPSTREAM_TIMEOUT' || c === 'REQUEST_TIMEOUT' || status === 504 || status === 408) return KIND.TIMEOUT;
  if (c === 'MALFORMED_RESPONSE') return KIND.MALFORMED;
  if (c === 'RATE_LIMITED' || c === 'AI_QUOTA_EXCEEDED' || status === 429) return KIND.RATE_LIMIT;
  if (status === 401) return AUTH_CODES.has(c) ? KIND.AUTH : KIND.SESSION;
  if (status === 403) return KIND.FORBIDDEN;
  if (status === 404) return KIND.NOT_FOUND;
  if (status === 409) return KIND.CONFLICT;
  if (UNAVAILABLE_CODES.has(c) || status === 502 || status === 503) return KIND.UNAVAILABLE;
  if (status >= 500) return KIND.SERVER;
  if (status === 400 || status === 413 || status === 415 || status === 422) return KIND.VALIDATION;
  if (status >= 400) return KIND.VALIDATION;
  return KIND.UNKNOWN;
}

export function errorKind(err) {
  if (!isObj(err)) return KIND.UNKNOWN;
  if (isCancelled(err)) return KIND.CANCELLED;
  if (isApiError(err)) return err.kind || classify(err);
  // Browser-level failures that did not go through apiClient.
  if (err.name === 'TypeError' && /fetch|network|load failed/i.test(String(err.message))) {
    return typeof navigator !== 'undefined' && navigator.onLine === false ? KIND.OFFLINE : KIND.NETWORK;
  }
  return KIND.UNKNOWN;
}

/**
 * The `.message` an ApiError carries. Server text is kept ONLY when it is a 4xx the backend wrote
 * for users; anything technical becomes global copy. Never returns "Request failed: 500" etc.
 */
export function safeApiMessage({ status = 0, code = null, text = '' } = {}) {
  const kind = classify({ status, code });
  const authored = typeof text === 'string' ? text.trim() : '';
  const userAuthored = status >= 400 && status < 500 && status !== 401 && authored && !/^request failed/i.test(authored);
  if (kind === KIND.SESSION) return GLOBAL_MESSAGES[KIND.SESSION];
  // 401 wrong-password style: server copy is authored and already enumeration-safe.
  if (kind === KIND.AUTH) return authored || GLOBAL_MESSAGES[KIND.AUTH];
  if (userAuthored) return authored;
  return GLOBAL_MESSAGES[kind] || GLOBAL_MESSAGES[KIND.UNKNOWN];
}

/** Camera / media / geolocation failures are DOMExceptions with developer-oriented text. */
function deviceMessage(err, context) {
  const n = isObj(err) ? err.name : '';
  if (context === 'camera' || context === 'scan') {
    if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'PermissionDeniedError') {
      return 'Camera access is blocked. Please allow camera permission in your browser settings and try again.';
    }
    if (n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError') {
      return 'No camera was found on this device.';
    }
    if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError') {
      return 'Your camera is in use by another app. Close it and try again.';
    }
  }
  if (context === 'jogging' && isObj(err) && typeof err.code === 'number' && err.PERMISSION_DENIED !== undefined) {
    if (err.code === 1) return 'Location access is blocked. Please allow location permission to track your run.';
    if (err.code === 2) return "We can't find your location right now. Move to an open area and try again.";
    if (err.code === 3) return 'Finding your location is taking longer than expected. Please try again.';
  }
  return null;
}

/**
 * @param {unknown} err
 * @param {{ context?: keyof typeof CONTEXT_MESSAGES | string, action?: 'fail' | 'load', fallback?: string }} [opts]
 * @returns {string | null} null for cancellations (nothing should be shown)
 */
export function getUserFriendlyError(err, { context, action = 'fail', fallback } = {}) {
  const kind = errorKind(err);
  if (kind === KIND.CANCELLED) return null;

  const device = deviceMessage(err, context);
  if (device) return device;

  // Link/device problems and session loss read the same everywhere.
  if (kind === KIND.OFFLINE || kind === KIND.NETWORK || kind === KIND.SESSION) return GLOBAL_MESSAGES[kind];

  const ctx = CONTEXT_MESSAGES[context];
  // A daily-quota message is specific and accurate ("try again tomorrow"): never replace it.
  if (isApiError(err) && err.code === 'AI_QUOTA_EXCEEDED') return err.message || GLOBAL_MESSAGES[KIND.RATE_LIMIT];
  // A 4xx the backend wrote for the user (validation, duplicates, quota text) beats generic copy.
  if (isApiError(err) && (kind === KIND.VALIDATION || kind === KIND.CONFLICT || kind === KIND.AUTH || kind === KIND.NOT_FOUND || kind === KIND.FORBIDDEN)) {
    return err.message || GLOBAL_MESSAGES[kind];
  }
  if (ctx) {
    if (ctx[kind]) return ctx[kind];
    // Timeouts: a slow server is not a feature-specific failure; keep the accurate global copy.
    if (kind === KIND.TIMEOUT || kind === KIND.RATE_LIMIT) return GLOBAL_MESSAGES[kind];
    return (action === 'load' && ctx.load) || ctx.fail;
  }
  if (isApiError(err)) return err.message || fallback || GLOBAL_MESSAGES[kind];
  return fallback || GLOBAL_MESSAGES[KIND.UNKNOWN];
}

// Native JS error classes signal a programming bug or a library failure ("Cannot read properties
// of undefined"), never user-meaningful text. Plain `Error`s are what our own code throws with
// authored copy, so those pass through.
const BUG_ERRORS = new Set(['TypeError', 'ReferenceError', 'RangeError', 'SyntaxError', 'EvalError', 'URIError']);
const TECHNICAL = /(\bECONN\w*|\bETIMEDOUT|\bENOTFOUND|\bundefined\b|\bnull\b|\bNaN\b|\bat \S+ \(|\.jsx?:\d+|\bSELECT\b|\bnpm run\b|\bVITE_\w+|\bAxiosError|failed to fetch|networkerror|\bstack\b|Unexpected token|is not a function|not defined)/i;

/**
 * Drop-in for `err.message` / `err?.message || 'Fallback'` at any UI sink (setError, toast, note).
 * ApiError → its already-safe message (a specific `fallback` wins for opaque 5xx/unknown);
 * our own authored Errors → their text; bugs, DOMExceptions and technical-looking text → fallback.
 * @param {unknown} err
 * @param {string} [fallback]
 */
export function userMessage(err, fallback) {
  const fb = fallback || GLOBAL_MESSAGES[KIND.UNKNOWN];
  if (!isObj(err)) return fb;
  if (isApiError(err)) {
    const k = err.kind || classify(err);
    if ((k === KIND.SERVER || k === KIND.UNKNOWN || k === KIND.MALFORMED) && fallback) return fallback;
    return err.message || fb;
  }
  const text = typeof err.message === 'string' ? err.message.trim() : '';
  if (!text) return fb;
  if (BUG_ERRORS.has(err.name) || (typeof DOMException !== 'undefined' && err instanceof DOMException)) return fb;
  if (TECHNICAL.test(text)) return fb;
  return text;
}

/** Whether retrying the same request could plausibly succeed (drives "Try again" affordances). */
export function isRetryable(err) {
  const k = errorKind(err);
  if (isApiError(err) && err.retryable === false) return false;
  return k === KIND.OFFLINE || k === KIND.NETWORK || k === KIND.TIMEOUT || k === KIND.UNAVAILABLE || k === KIND.SERVER || k === KIND.RATE_LIMIT || k === KIND.MALFORMED;
}

/** Connectivity-class failures are shown once by the connection banner, not as per-call toasts. */
export function isConnectivityKind(kind) {
  return kind === KIND.OFFLINE || kind === KIND.NETWORK || kind === KIND.TIMEOUT || kind === KIND.UNAVAILABLE;
}
