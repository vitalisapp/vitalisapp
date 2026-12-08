// Central error handling: classification, safe copy, apiClient normalisation, 401 dedupe,
// connection state, toast de-duplication. No browser: fetch/window/navigator are faked.
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

// --- minimal browser globals (set before importing modules that touch them) -----------------
const win = new EventTarget();
win.location = { pathname: '/dashboard' };
globalThis.window = win;
let onLine = true;
Object.defineProperty(globalThis, 'navigator', { value: { get onLine() { return onLine; } }, configurable: true });

const { apiFetch, ApiError } = await import('../../src/lib/apiClient.js');
const em = await import('../../src/lib/errorMessages.js');
const { KIND, classify, safeApiMessage, getUserFriendlyError, userMessage, errorKind, isRetryable } = em;
const conn = await import('../../src/lib/connectionState.js');
const { useToastStore } = await import('../../src/stores/toastStore.js');
const { notifyError } = await import('../../src/lib/notifyError.js');

const TECH = /npm run|VITE_|ECONN|ETIMEDOUT|Failed to fetch|NetworkError|Request failed|stack|SELECT |TypeError|undefined/i;

function res(status, body, { headers = {}, json = true } = {}) {
  const h = new Map(Object.entries({ ...(json ? { 'content-type': 'application/json' } : {}), ...headers }).map(([k, v]) => [k.toLowerCase(), v]));
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => h.get(k.toLowerCase()) ?? null },
    json: async () => { if (body === '__bad__') throw new SyntaxError('Unexpected token < in JSON'); return body; },
  };
}
const realFetch = globalThis.fetch;
const useFetch = (fn) => { globalThis.fetch = fn; };

beforeEach(() => {
  onLine = true;
  win.location.pathname = '/dashboard';
  conn.__resetConnectionState();
  useToastStore.getState().clearToasts();
});
afterEach(() => { globalThis.fetch = realFetch; });

async function failure(promise) {
  try { await promise; } catch (e) { return e; }
  assert.fail('expected rejection');
}

describe('classification + safe messages', () => {
  it('hides raw server text on 5xx and never says "Request failed: 500"', () => {
    const m = safeApiMessage({ status: 500, code: null, text: "ER_BAD_FIELD_ERROR: Unknown column 'x' in SELECT * FROM users" });
    assert.equal(m, em.GLOBAL_MESSAGES[KIND.SERVER]);
    assert.doesNotMatch(safeApiMessage({ status: 500, text: '' }), /Request failed/);
    assert.doesNotMatch(safeApiMessage({ status: 502, text: 'Bad gateway at /srv/app.js' }), /Bad gateway|srv/);
  });

  it('keeps 4xx text the backend wrote for the user, but not "Request failed: 4xx"', () => {
    assert.equal(safeApiMessage({ status: 400, code: 'EMAIL_EXISTS', text: 'Email already registered in Vitalis labs.' }), 'Email already registered in Vitalis labs.');
    assert.equal(safeApiMessage({ status: 404, text: 'Request failed: 404' }), em.GLOBAL_MESSAGES[KIND.NOT_FOUND]);
  });

  it('separates session loss from wrong credentials (both are 401)', () => {
    assert.equal(classify({ status: 401, code: 'INVALID_SESSION' }), KIND.SESSION);
    assert.equal(classify({ status: 401, code: 'UNAUTHORIZED' }), KIND.SESSION);
    assert.equal(classify({ status: 401, code: 'INVALID_CREDENTIALS' }), KIND.AUTH);
    assert.equal(classify({ status: 401, code: 'INVALID_PASSWORD' }), KIND.AUTH);
    assert.equal(safeApiMessage({ status: 401, code: 'INVALID_CREDENTIALS', text: 'Invalid credentials' }), 'Invalid credentials');
    assert.equal(safeApiMessage({ status: 401, code: 'INVALID_SESSION', text: 'Invalid session' }), em.GLOBAL_MESSAGES[KIND.SESSION]);
  });

  it('classifies the status table', () => {
    const k = (status, code) => classify({ status, code });
    assert.equal(k(429), KIND.RATE_LIMIT);
    assert.equal(k(403), KIND.FORBIDDEN);
    assert.equal(k(409), KIND.CONFLICT);
    assert.equal(k(503), KIND.UNAVAILABLE);
    assert.equal(k(502), KIND.UNAVAILABLE);
    assert.equal(k(504), KIND.TIMEOUT);
    assert.equal(k(500), KIND.SERVER);
    assert.equal(k(400), KIND.VALIDATION);
    assert.equal(k(0, 'OFFLINE'), KIND.OFFLINE);
    assert.equal(k(0, 'NETWORK'), KIND.NETWORK);
    assert.equal(k(0, 'ABORTED'), KIND.CANCELLED);
    assert.equal(k(503, 'DB_UNAVAILABLE'), KIND.UNAVAILABLE);
  });
});

describe('getUserFriendlyError — context aware', () => {
  const api = (status, code, text = '') => new ApiError(safeApiMessage({ status, code, text }), { status, code });

  it('uses feature copy for failures', () => {
    assert.equal(getUserFriendlyError(api(500), { context: 'dashboard' }), 'Unable to load your dashboard. Please try again.');
    assert.equal(getUserFriendlyError(api(500), { context: 'messenger' }), 'Your message could not be sent. Tap to retry.');
    assert.equal(getUserFriendlyError(api(500), { context: 'jogging' }), 'Unable to save your jogging activity. Please try again.');
    assert.equal(getUserFriendlyError(api(500), { context: 'food' }), 'Your meal could not be saved. Please try again.');
    assert.equal(getUserFriendlyError(api(500), { context: 'notifications' }), 'Unable to load notifications. Please try again.');
    assert.equal(getUserFriendlyError(api(500), { context: 'report' }), 'Unable to generate the report. Please try again.');
  });

  it('service outages read as service problems, not image/user problems', () => {
    assert.match(getUserFriendlyError(api(503, 'AI_UNAVAILABLE'), { context: 'scan' }), /currently busy/);
    assert.match(getUserFriendlyError(api(500), { context: 'scan' }), /could not analyze your food image/);
    assert.equal(getUserFriendlyError(api(503, 'AI_UNAVAILABLE'), { context: 'coach' }), 'AI Coach is temporarily unavailable. Please try again shortly.');
  });

  it('does not blame the internet for server failures, nor the server for being offline', () => {
    const offline = new ApiError(em.GLOBAL_MESSAGES[KIND.OFFLINE], { status: 0, code: 'OFFLINE' });
    assert.match(getUserFriendlyError(offline, { context: 'dashboard' }), /offline/i);
    assert.doesNotMatch(getUserFriendlyError(api(500), { context: 'dashboard' }), /internet|offline/i);
    const net = new ApiError(em.GLOBAL_MESSAGES[KIND.NETWORK], { status: 0, code: 'NETWORK' });
    assert.equal(getUserFriendlyError(net, { context: 'coach' }), 'Unable to connect to VITALIS. Please try again in a moment.');
  });

  it('returns null for cancellations (nothing to show)', () => {
    assert.equal(getUserFriendlyError(new ApiError('Request cancelled.', { code: 'ABORTED' }), { context: 'dashboard' }), null);
    assert.equal(getUserFriendlyError(Object.assign(new Error('x'), { name: 'AbortError' })), null);
  });

  it('keeps specific 4xx / quota text over context copy', () => {
    const v = api(400, 'BAD_DATE', 'That date is in the future.');
    assert.equal(getUserFriendlyError(v, { context: 'food' }), 'That date is in the future.');
    const q = api(429, 'AI_QUOTA_EXCEEDED', 'Daily AI limit reached. Try again tomorrow.');
    assert.equal(getUserFriendlyError(q, { context: 'scan' }), 'Daily AI limit reached. Try again tomorrow.');
  });

  it('maps camera permission DOMExceptions', () => {
    const denied = Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' });
    assert.match(getUserFriendlyError(denied, { context: 'camera' }), /permission/i);
    const none = Object.assign(new Error('Requested device not found'), { name: 'NotFoundError' });
    assert.match(getUserFriendlyError(none, { context: 'camera' }), /No camera/);
    assert.equal(getUserFriendlyError(new Error('whatever'), { context: 'camera' }), 'Unable to access your camera. Please check your camera permissions.');
  });

  it('retry affordance only for retryable failures', () => {
    assert.equal(isRetryable(api(503)), true);
    assert.equal(isRetryable(api(403)), false);
    assert.equal(isRetryable(api(400, 'X', 'bad')), false);
  });
});

describe('userMessage (drop-in for err.message)', () => {
  it('passes safe ApiError text and authored Errors; blocks bugs and technical text', () => {
    assert.equal(userMessage(new ApiError('Email taken.', { status: 400 })), 'Email taken.');
    assert.equal(userMessage(new Error('Pick a photo first.'), 'Fallback'), 'Pick a photo first.');
    assert.equal(userMessage(new TypeError("Cannot read properties of undefined (reading 'x')"), 'Could not save.'), 'Could not save.');
    assert.equal(userMessage(new Error('connect ECONNREFUSED 127.0.0.1:3000'), 'Could not save.'), 'Could not save.');
    assert.equal(userMessage(new SyntaxError('Unexpected token <'), 'Could not save.'), 'Could not save.');
    assert.equal(userMessage(null, 'Could not save.'), 'Could not save.');
    assert.doesNotMatch(userMessage(undefined), TECH);
  });

  it('prefers the specific fallback for opaque server failures', () => {
    const e = new ApiError(em.GLOBAL_MESSAGES[KIND.SERVER], { status: 500 });
    assert.equal(userMessage(e, 'Could not save this QR.'), 'Could not save this QR.');
    const offline = new ApiError(em.GLOBAL_MESSAGES[KIND.OFFLINE], { status: 0, code: 'OFFLINE' });
    assert.match(userMessage(offline, 'Could not save this QR.'), /offline/i);
  });
});

describe('apiClient normalisation', () => {
  it('turns a 500 with a raw message into safe copy and keeps the request id', async () => {
    useFetch(async () => res(500, { error: 'SQL: SELECT * FROM users failed', code: 'INTERNAL_ERROR', requestId: 'req-abc12345' }));
    const e = await failure(apiFetch('/api/x'));
    assert.ok(e instanceof ApiError);
    assert.equal(e.status, 500);
    assert.equal(e.requestId, 'req-abc12345');
    assert.doesNotMatch(e.message, TECH);
    assert.equal(e.kind, KIND.SERVER);
  });

  it('keeps authored 4xx validation text', async () => {
    useFetch(async () => res(400, { error: 'Name is required.', code: 'VALIDATION_ERROR', requestId: 'r1xxxxxx' }));
    const e = await failure(apiFetch('/api/x', { method: 'POST', body: '{}' }));
    assert.equal(e.message, 'Name is required.');
    assert.equal(e.kind, KIND.VALIDATION);
  });

  it('distinguishes offline from server-unreachable (navigator.onLine is only a hint)', async () => {
    useFetch(async () => { throw new TypeError('Failed to fetch'); });
    let e = await failure(apiFetch('/api/x'));
    assert.equal(e.code, 'NETWORK');
    assert.equal(e.message, em.GLOBAL_MESSAGES[KIND.NETWORK]);
    onLine = false;
    e = await failure(apiFetch('/api/x'));
    assert.equal(e.code, 'OFFLINE');
    assert.doesNotMatch(e.message, TECH);
  });

  it('times out with friendly copy', async () => {
    useFetch((url, { signal }) => new Promise((_, reject) => { signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))); }));
    const e = await failure(apiFetch('/api/x', { timeoutMs: 20 }));
    assert.equal(e.code, 'TIMEOUT');
    assert.equal(e.kind, KIND.TIMEOUT);
    assert.equal(e.message, em.GLOBAL_MESSAGES[KIND.TIMEOUT]);
  });

  it('treats caller aborts as cancellations, not failures', async () => {
    useFetch((url, { signal }) => new Promise((_, reject) => { signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))); }));
    const ctrl = new AbortController();
    const p = apiFetch('/api/x', { method: 'POST', body: '{}', signal: ctrl.signal });
    ctrl.abort();
    const e = await failure(p);
    assert.equal(errorKind(e), KIND.CANCELLED);
    assert.equal(getUserFriendlyError(e), null);
  });

  it('rejects HTML / broken JSON bodies on 200 as malformed responses', async () => {
    useFetch(async () => res(200, null, { json: false, headers: { 'content-type': 'text/html' } }));
    let e = await failure(apiFetch('/api/x'));
    assert.equal(e.code, 'MALFORMED_RESPONSE');
    useFetch(async () => res(200, '__bad__'));
    e = await failure(apiFetch('/api/y'));
    assert.equal(e.code, 'MALFORMED_RESPONSE');
    assert.doesNotMatch(e.message, TECH);
  });

  it('still allows 204 No Content', async () => {
    useFetch(async () => res(204, null, { json: false }));
    assert.equal(await apiFetch('/api/x', { method: 'DELETE' }), null);
  });

  it('fires ONE session-expired event for parallel session-loss 401s, re-armed by a success', async () => {
    let events = 0;
    const on = () => { events += 1; };
    win.addEventListener('vitalis:unauthorized', on);
    useFetch(async () => res(401, { error: 'Invalid session', code: 'INVALID_SESSION' }));
    const results = await Promise.all(['/a', '/b', '/c', '/d', '/e'].map((p) => failure(apiFetch(p))));
    assert.equal(events, 1);
    for (const e of results) assert.equal(e.kind, KIND.SESSION);
    // a successful response proves the session is alive again → next loss may fire again
    useFetch(async () => res(200, { ok: true }));
    await apiFetch('/ok');
    useFetch(async () => res(401, { error: 'Invalid session', code: 'INVALID_SESSION' }));
    await failure(apiFetch('/again'));
    assert.equal(events, 2);
    win.removeEventListener('vitalis:unauthorized', on);
  });

  it('does NOT treat wrong credentials / wrong password as session loss', async () => {
    let events = 0;
    const on = () => { events += 1; };
    win.addEventListener('vitalis:unauthorized', on);
    useFetch(async () => res(401, { error: 'Invalid credentials', code: 'INVALID_CREDENTIALS' }));
    const e = await failure(apiFetch('/api/auth/login', { method: 'POST', body: '{}' }));
    assert.equal(events, 0);
    assert.equal(e.message, 'Invalid credentials');
    useFetch(async () => res(401, { error: 'Current password is incorrect', code: 'INVALID_PASSWORD' }));
    await failure(apiFetch('/api/auth/change-password', { method: 'POST', body: '{}' }));
    assert.equal(events, 0);
    win.removeEventListener('vitalis:unauthorized', on);
  });

  it('does not fire on public screens or when the caller opts out', async () => {
    let events = 0;
    const on = () => { events += 1; };
    win.addEventListener('vitalis:unauthorized', on);
    useFetch(async () => res(401, { error: 'x', code: 'UNAUTHORIZED' }));
    win.location.pathname = '/login';
    await failure(apiFetch('/api/auth/me'));
    win.location.pathname = '/dashboard';
    await failure(apiFetch('/api/auth/me2', { skipAuthRedirect: true }));
    assert.equal(events, 0);
    win.removeEventListener('vitalis:unauthorized', on);
  });
});

describe('connection state', () => {
  it('shows the banner only after repeated failures and clears it on success', async () => {
    useFetch(async () => { throw new TypeError('Failed to fetch'); });
    await failure(apiFetch('/a'));
    assert.equal(conn.useConnectionStore.getState().serverReachable, true, 'one blip is not an outage');
    await failure(apiFetch('/b'));
    assert.equal(conn.useConnectionStore.getState().serverReachable, false);
    let recovered = 0;
    const on = () => { recovered += 1; };
    win.addEventListener('vitalis:reconnected', on);
    useFetch(async () => res(200, { ok: 1 }));
    await apiFetch('/c');
    assert.equal(conn.useConnectionStore.getState().serverReachable, true);
    assert.equal(recovered, 1);
    win.removeEventListener('vitalis:reconnected', on);
  });

  it('proxy 502 without our envelope counts as unreachable; our own 500 does not', async () => {
    useFetch(async () => res(502, null, { json: false }));
    await failure(apiFetch('/a'));
    await failure(apiFetch('/b'));
    assert.equal(conn.useConnectionStore.getState().serverReachable, false);
    conn.__resetConnectionState();
    useFetch(async () => res(500, { error: 'x', code: 'INTERNAL_ERROR', requestId: 'req-12345678' }));
    await failure(apiFetch('/a'));
    await failure(apiFetch('/b'));
    assert.equal(conn.useConnectionStore.getState().serverReachable, true);
  });
});

describe('toasts: no spam', () => {
  it('collapses identical toasts', () => {
    const { addToast } = useToastStore.getState();
    for (let i = 0; i < 5; i += 1) addToast('Unable to load your dashboard. Please try again.', 'error', 0);
    assert.equal(useToastStore.getState().toasts.length, 1);
    addToast('Something else', 'error', 0);
    assert.equal(useToastStore.getState().toasts.length, 2);
  });

  it('notifyError: toasts action failures, skips cancellations and session loss', () => {
    const server = new ApiError(em.GLOBAL_MESSAGES[KIND.SERVER], { status: 500 });
    assert.equal(notifyError(server, { context: 'food' }), 'Your meal could not be saved. Please try again.');
    assert.equal(useToastStore.getState().toasts.length, 1);
    useToastStore.getState().clearToasts();
    assert.equal(notifyError(new ApiError('c', { code: 'ABORTED' })), null);
    assert.equal(notifyError(new ApiError('s', { status: 401, code: 'INVALID_SESSION' })), null);
    assert.equal(useToastStore.getState().toasts.length, 0);
  });

  it('notifyError: connectivity failures do not toast while the banner is up', () => {
    conn.reportApiUnreachable();
    conn.reportApiUnreachable();
    const net = new ApiError(em.GLOBAL_MESSAGES[KIND.NETWORK], { status: 0, code: 'NETWORK' });
    for (let i = 0; i < 5; i += 1) notifyError(net, { context: 'dashboard' });
    assert.equal(useToastStore.getState().toasts.length, 0);
    conn.__resetConnectionState();
    notifyError(net, { context: 'dashboard' });
    assert.equal(useToastStore.getState().toasts.length, 1);
  });
});
