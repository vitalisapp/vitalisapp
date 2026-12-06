// Web Push + notification preferences: pure rules, gating, retries, dedupe, SSRF guard.
const { describe, it, afterEach, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

// Services reach the DB only through repositories, so the repositories are the stubbed seam.
const prefRepo = require('../../src/repositories/NotificationPreferenceRepo');
const subRepo = require('../../src/repositories/PushSubscriptionRepo');
const deliveryRepo = require('../../src/repositories/PushDeliveryRepo');
const notifRepo = require('../../src/repositories/NotificationRepo');
const push = require('../../src/services/push.service');
const prefs = require('../../src/services/notificationPrefs.service');
const notifications = require('../../src/services/notification.service');
const { dispatch } = require('../../src/services/notificationDispatch.service');
const { describePush, safeUrl } = require('../../src/utils/notificationTemplates');
const schema = require('../../src/validations/notification.schema');
const rules = require('../../src/utils/reminderRules');

const realRepos = [prefRepo, subRepo, deliveryRepo, notifRepo].map((r) => [r, { ...r }]);
afterEach(() => { for (const [r, original] of realRepos) Object.assign(r, original); push._reset(); });

describe('templates', () => {
  it('never pushes self-logged confirmations', () => {
    assert.equal(describePush({ source: 'task', category: 'TRAINING' }).pushable, false);
    assert.equal(describePush({ source: 'client' }).pushable, false);
  });
  it('uses generic text for health categories (no measurements on a lock screen)', () => {
    const d = describePush({ source: null, category: 'PROGRESS', message: 'Weight 71.2 kg' });
    assert.doesNotMatch(d.body, /kg|\d/);
  });
  it('security notices are high priority', () => {
    assert.equal(describePush({ source: 'auth' }).priority, 'high');
  });
  it('only same-origin in-app paths are destinations', () => {
    assert.equal(safeUrl('/community'), '/community');
    for (const bad of ['https://evil.test', '//evil.test', 'javascript:alert(1)', '/a\\b', 'community', '/x\n']) {
      assert.equal(safeUrl(bad), null, bad);
    }
    assert.equal(describePush({ source: 'message', url: 'https://evil.test' }).url, '/community/messages');
  });
  it('strips control characters and bounds length', () => {
    const d = describePush({ source: 'friend', pushBody: `hi\u0000\n${'x'.repeat(500)}` });
    assert.ok(d.body.length <= 140);
    assert.doesNotMatch(d.body, /[\u0000-\u001f]/);
  });
});

describe('endpoint validation (SSRF guard)', () => {
  it('accepts real push services', () => {
    assert.equal(push.isAllowedEndpoint('https://fcm.googleapis.com/fcm/send/abc'), true);
    assert.equal(push.isAllowedEndpoint('https://updates.push.services.mozilla.com/wpush/v2/abc'), true);
    assert.equal(push.isAllowedEndpoint('https://web.push.apple.com/abc'), true);
    assert.equal(push.isAllowedEndpoint('https://par02p.notify.windows.com/w/?token=x'), true);
  });
  it('rejects internal, plain-http, IP, odd-port and look-alike hosts', () => {
    for (const bad of [
      'http://fcm.googleapis.com/x', 'https://localhost/x', 'https://127.0.0.1/x', 'https://[::1]/x',
      'https://169.254.169.254/latest', 'https://fcm.googleapis.com:8443/x', 'https://evilfcm.googleapis.com.evil.test/x',
      'https://user:pw@fcm.googleapis.com/x', 'https://notfcm.googleapis.com.attacker.io/x', 'ftp://fcm.googleapis.com', '',
    ]) assert.equal(push.isAllowedEndpoint(bad), false, bad);
    assert.equal(push.isAllowedEndpoint(undefined), false);
  });
});

describe('quiet hours', () => {
  const at = (iso) => new Date(iso);
  it('is off unless both ends are set', () => {
    assert.equal(prefs.isQuietNow({ quiet_start: null, quiet_end: null }), false);
    assert.equal(prefs.isQuietNow({ quiet_start: 60, quiet_end: null }), false);
  });
  it('handles a window crossing midnight in the user time zone', () => {
    const p = { quiet_start: 22 * 60, quiet_end: 7 * 60, timezone: 'Asia/Manila' }; // UTC+8
    assert.equal(prefs.isQuietNow(p, at('2026-01-01T15:00:00Z')), true); // 23:00 Manila
    assert.equal(prefs.isQuietNow(p, at('2026-01-01T20:00:00Z')), true); // 04:00 Manila
    assert.equal(prefs.isQuietNow(p, at('2026-01-01T04:00:00Z')), false); // 12:00 Manila
  });
  it('same-day window', () => {
    const p = { quiet_start: 13 * 60, quiet_end: 15 * 60, timezone: 'UTC' };
    assert.equal(prefs.isQuietNow(p, at('2026-01-01T14:00:00Z')), true);
    assert.equal(prefs.isQuietNow(p, at('2026-01-01T15:00:00Z')), false);
  });
  it('uses a different zone differently', () => {
    const p = { quiet_start: 22 * 60, quiet_end: 7 * 60, timezone: 'America/New_York' };
    assert.equal(prefs.isQuietNow(p, at('2026-01-01T15:00:00Z')), false); // 10:00 NY
  });
});

describe('preferences', () => {
  it('missing table falls back to defaults', async () => {
    prefRepo.findByUserId = async () => { throw Object.assign(new Error('no table'), { code: 'P2021' }); };
    assert.deepEqual(await prefs.getPrefs(1), { ...prefs.DEFAULTS });
  });
  it('rejects half-set quiet hours and unknown zones', async () => {
    prefRepo.findByUserId = async () => null;
    await assert.rejects(prefs.savePrefs(1, { quiet_start: 60 }), /both a start and an end/);
    await assert.rejects(prefs.savePrefs(1, { timezone: 'Mars/Base' }), /Unknown time zone/);
  });
  it('saves the merged preferences through the repository', async () => {
    let saved;
    prefRepo.findByUserId = async () => null;
    prefRepo.upsert = async (userId, values) => { saved = { userId, values }; };
    const out = await prefs.savePrefs(3, { push_goals: false, quiet_start: 0, quiet_end: 420 });
    assert.equal(saved.userId, 3);
    assert.equal(saved.values.push_goals, false);
    assert.equal(saved.values.push_messages, true);
    assert.equal(saved.values.quiet_end, 420);
    assert.equal(out.push_goals, false);
  });
  it('schema validates ranges and requires something to update', () => {
    assert.equal(schema.preferencesSchema.safeParse({}).success, false);
    assert.equal(schema.preferencesSchema.safeParse({ quiet_start: 1500 }).success, false);
    assert.equal(schema.preferencesSchema.safeParse({ quiet_start: 0, quiet_end: 420, push_goals: false }).success, true);
    assert.equal(schema.preferencesSchema.safeParse({ push_goals: 'yes' }).success, false);
  });
  it('subscription schema needs endpoint and both keys', () => {
    const ok = { endpoint: 'https://fcm.googleapis.com/x', keys: { p256dh: 'a', auth: 'b' } };
    assert.equal(schema.subscribeSchema.safeParse(ok).success, true);
    assert.equal(schema.subscribeSchema.safeParse({ endpoint: ok.endpoint }).success, false);
    assert.equal(schema.subscribeSchema.safeParse({ ...ok, endpoint: 'nope' }).success, false);
  });
});

describe('dispatch gating', () => {
  let sent;
  const prefRow = (over = {}) => ({ push_enabled: 1, push_messages: 1, push_friends: 1, push_reminders: 1, push_goals: 1, push_system: 1, quiet_start: null, quiet_end: null, timezone: null, ...over });
  const fakeSender = (behaviour) => ({ sendNotification: async (sub, body, opts) => { sent.push({ sub, body: JSON.parse(body), opts }); return behaviour ? behaviour(sub) : { statusCode: 201 }; } });
  const mockDb = (row, subs = [{ id: 1, endpoint: 'https://fcm.googleapis.com/a', p256dh: 'k', auth: 'a', failure_count: 0 }]) => {
    const log = [];
    prefRepo.findByUserId = async () => prefRow(row);
    subRepo.listActive = async () => subs;
    subRepo.deleteById = async (id) => { log.push({ op: 'deleteById', id }); };
    subRepo.markSuccess = async (id) => { log.push({ op: 'markSuccess', id }); };
    subRepo.markFailure = async (id, after) => { log.push({ op: 'markFailure', id, after }); };
    deliveryRepo.record = async (d) => { log.push({ op: 'record', ...d }); };
    return log;
  };
  beforeEach(() => { sent = []; });

  it('skips when push is not configured', async () => {
    push._reset(); delete process.env.VAPID_PUBLIC_KEY;
    assert.equal((await dispatch(1, { source: 'message', category: 'SOCIAL' })).reason, 'push-not-configured');
  });
  it('never pushes task confirmations', async () => {
    push._reset(fakeSender()); mockDb();
    assert.equal((await dispatch(1, { source: 'task', category: 'TRAINING' })).reason, 'in-app-only');
    assert.equal(sent.length, 0);
  });
  it('respects the master switch and category switches', async () => {
    push._reset(fakeSender());
    mockDb({ push_enabled: 0 });
    assert.equal((await dispatch(1, { source: 'message', category: 'SOCIAL' })).reason, 'push-disabled');
    mockDb({ push_messages: 0 });
    assert.equal((await dispatch(1, { source: 'message', category: 'SOCIAL' })).reason, 'category-disabled');
    assert.equal(sent.length, 0);
  });
  it('quiet hours hold normal pushes but let security through', async () => {
    push._reset(fakeSender()); mockDb({ quiet_start: 0, quiet_end: 1439, timezone: 'UTC' });
    assert.equal((await dispatch(1, { source: 'message', category: 'SOCIAL' })).reason, 'quiet-hours');
    assert.equal((await dispatch(1, { source: 'auth', category: 'SYSTEM' })).pushed, true);
  });
  it('delivers a privacy-safe payload with a tag, TTL and urgency', async () => {
    push._reset(fakeSender()); mockDb();
    const r = await dispatch(7, { id: 99, source: 'reminder', category: 'NUTRITION' });
    assert.equal(r.pushed, true);
    assert.equal(sent[0].body.tag, 'n-99');
    assert.equal(sent[0].body.url, '/dashboard');
    assert.equal(sent[0].opts.urgency, 'low');
  });
  it('removes a subscription the push service reports gone (410) and records the delivery', async () => {
    push._reset(fakeSender(() => { throw Object.assign(new Error('gone'), { statusCode: 410 }); }));
    const log = mockDb();
    const r = await dispatch(1, { id: 5, source: 'message', category: 'SOCIAL' });
    assert.equal(r.summary.expired, 1);
    assert.ok(log.some((l) => l.op === 'deleteById' && l.id === 1));
    assert.ok(log.some((l) => l.op === 'record' && l.status === 'expired' && l.notificationId === 5));
  });
  it('permanent client errors are not retried; failures are counted', async () => {
    let calls = 0;
    push._reset(fakeSender(() => { calls += 1; throw Object.assign(new Error('bad'), { statusCode: 403 }); }));
    const log = mockDb();
    const r = await dispatch(1, { id: 5, source: 'message', category: 'SOCIAL' });
    assert.equal(calls, 1);
    assert.equal(r.summary.failed, 1);
    assert.ok(log.some((l) => l.op === 'markFailure' && l.id === 1));
  });
  it('a dispatch error never throws to the caller', async () => {
    push._reset(fakeSender());
    prefRepo.findByUserId = async () => { throw new Error('db down'); };
    assert.equal((await dispatch(1, { source: 'message', category: 'SOCIAL' })).reason, 'error');
  });
});

describe('createNotification extras', () => {
  it('stores title/url/priority and returns the id', async () => {
    let row;
    notifRepo.insertExtended = async (r) => { row = r; return { id: 9 }; };
    const r = await notifications.createNotification(1, 'hi', 'info', 'SOCIAL', 'message', { title: 'T', url: '/community', priority: 'high' });
    assert.deepEqual(r, { category: 'SOCIAL', id: 9 });
    assert.equal(row.title, 'T'); assert.equal(row.url, '/community'); assert.equal(row.priority, 'high');
  });
  it('reports a duplicate when the dedupe key already exists', async () => {
    notifRepo.insertExtended = async () => ({ id: null, duplicate: true });
    const r = await notifications.createNotification(1, 'hi', 'info', 'SOCIAL', 'friend', { dedupeKey: 'k' });
    assert.equal(r.duplicate, true);
  });
  it('falls back to the legacy insert before the migration is applied', async () => {
    notifRepo.insertExtended = async () => null; // repo signals "extended columns missing"
    notifRepo.insertBasic = async () => ({ id: 12 });
    const r = await notifications.createNotification(1, 'hi', 'info', 'SOCIAL', 'message', { url: '/community' });
    assert.equal(r.id, 12);
  });
});

describe('chat and fitness reminder push copy', () => {
  it('chat push shows who + preview and one tag per sender (replaces, not stacks)', () => {
    const d = describePush({ source: 'message', title: 'New chat from Ana', pushBody: 'see you at the gym', pushTag: 'chat-7' });
    assert.equal(d.title, 'New chat from Ana');
    assert.equal(d.body, 'see you at the gym');
    assert.equal(d.tag, 'chat-7');
    assert.equal(d.url, '/community/messages');
  });
  it('every reminder kind has a specific push title, text and in-app destination', () => {
    for (const [kind, k] of Object.entries(rules.KINDS)) {
      assert.ok(k.push?.title && k.push?.body, kind);
      assert.equal(safeUrl(k.push.url), k.push.url, kind);
      assert.doesNotMatch(k.push.body, /\d/, `${kind}: no counts/measurements on a lock screen`);
    }
    assert.match(rules.KINDS.inactive.push.title, /plan is ready/i);
  });
  it('reminder test sends use the reminders switch group', () => {
    assert.equal(describePush({ source: 'reminder_test' }).group, 'reminders');
  });
});

describe('delivery urgency', () => {
  it('chat, security and test pushes are high urgency so Android does not defer them', () => {
    for (const source of ['message', 'auth', 'test']) assert.equal(describePush({ source }).urgency, 'high', source);
  });
  it('urgency does not change quiet-hours behaviour (only priority does)', () => {
    assert.equal(describePush({ source: 'message' }).priority, 'normal');
    assert.equal(describePush({ source: 'reminder' }).urgency, 'low');
    assert.equal(describePush({ source: 'friend' }).urgency, 'normal');
  });
});
