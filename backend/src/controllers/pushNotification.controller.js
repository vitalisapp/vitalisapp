// Push subscriptions, notification preferences, history and the test notification.
// Thin controller: rules live in push.service / notificationPrefs.service /
// notificationDispatch.service. Every handler acts only on req.user.id — there is no
// user id in any body, query or path, so one user cannot touch another's data.
const notificationService = require('../services/notification.service');
const prefsService = require('../services/notificationPrefs.service');
const push = require('../services/push.service');
const { dispatch } = require('../services/notificationDispatch.service');
const { AppError } = require('../utils/errors');

// Tell the browser whether push is available and which public key to subscribe with.
// The private key never leaves the server; only the public half is returned.
async function getConfig(req, res, next) {
  try {
    res.json({
      configured: push.isConfigured(),
      publicKey: push.publicKey(),
      devices: push.isConfigured() ? await push.countActive(req.user.id) : 0,
    });
  } catch (e) { next(e); }
}

async function subscribe(req, res, next) {
  try {
    if (!push.isConfigured()) throw new AppError('Push notifications are not enabled on this server.', 503, 'PUSH_NOT_CONFIGURED');
    await push.saveSubscription(req.user.id, req.body, req.get('user-agent'));
    res.status(201).json({ success: true });
  } catch (e) { next(e); }
}

// Idempotent: unsubscribing a device that is already gone still succeeds.
async function unsubscribe(req, res, next) {
  try {
    await push.removeSubscription(req.user.id, req.body.endpoint);
    res.json({ success: true });
  } catch (e) { next(e); }
}

async function getPreferences(req, res, next) {
  try {
    res.json({ prefs: await prefsService.getPrefs(req.user.id), defaultTimeZone: prefsService.DEFAULT_TZ });
  } catch (e) { next(e); }
}

async function putPreferences(req, res, next) {
  try {
    res.json({ prefs: await prefsService.savePrefs(req.user.id, req.body) });
  } catch (e) { next(e); }
}

async function history(req, res, next) {
  try {
    const { limit, before, filter, category, scope, cursor } = req.query;
    // Legacy id-cursor callers (and only them) keep the old shape and ordering.
    if (before && !cursor && scope !== 'recent' && filter !== 'read') {
      const data = await notificationService.listHistory(req.user.id, {
        limit, beforeId: before, unreadOnly: filter === 'unread', category: category || null,
      });
      return res.json({ notifications: data.items, nextCursor: data.nextCursor, count: await notificationService.unreadCount(req.user.id) });
    }
    // The list and the totals are independent reads: issue them together so the request costs one round
    // trip to the database, not three in a row.
    const first = !cursor; // "load more" does not recount
    const [data, count, recentUnread] = await Promise.all([
      notificationService.listPage(req.user.id, { scope, limit, cursor: cursor || null, status: filter, category: category || null }),
      first ? notificationService.unreadCount(req.user.id) : null,
      // Header modal: how many unread fall in Today + Yesterday, so the client can state the number of
      // OLDER unread notifications exactly (global minus this).
      first && scope === 'recent' ? notificationService.recentUnreadCount(req.user.id) : null,
    ]);
    const body = { notifications: data.items, nextCursor: data.nextCursor, hasMore: data.hasMore };
    if (count !== null) body.count = count; // authoritative unread total rides along with a FIRST page only
    if (recentUnread !== null) body.recentUnread = recentUnread;
    res.json(body);
  } catch (e) { next(e); }
}

async function unreadCount(req, res, next) {
  try {
    res.json({ count: await notificationService.unreadCount(req.user.id) });
  } catch (e) { next(e); }
}

// Sends a real push through the real pipeline (no simulation) to the caller's own devices.
async function sendTest(req, res, next) {
  try {
    if (!push.isConfigured()) throw new AppError('Push notifications are not enabled on this server.', 503, 'PUSH_NOT_CONFIGURED');
    const userId = req.user.id;
    const message = 'Test notification: push notifications are working on this device.';
    const created = await notificationService.createNotification(userId, message, 'info', 'SYSTEM', 'test', { url: '/preferences' });
    const { broadcast } = require('./notification.controller');
    broadcast(String(userId), { id: created.id, message, type: 'info', category: created.category, source: 'test', url: '/preferences' });
    const result = await dispatch(userId, { id: created.id, category: created.category, source: 'test', url: '/preferences' });
    res.json({ success: true, pushed: result.pushed, reason: result.reason });
  } catch (e) { next(e); }
}

module.exports = { getConfig, subscribe, unsubscribe, getPreferences, putPreferences, history, unreadCount, sendTest };
