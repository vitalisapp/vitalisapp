// Notifications — business logic. DB access lives in repositories/NotificationRepo.
// SSE fan-out (client registry, broadcast, stream) stays in the controller.
const NotificationRepo = require('../repositories/NotificationRepo');

// ACTIVITY + PROGRESS: task notifications (utils/taskNotifications.js).
const CATEGORIES = ['TRAINING', 'ACTIVITY', 'NUTRITION', 'PROGRESS', 'RECOVERY', 'GOAL', 'SYSTEM', 'SOCIAL'];
const TYPES = ['info', 'success', 'warning', 'error'];

async function getNotifications(userId) {
  const count = await NotificationRepo.countUnread(userId);
  // `source` lets the client tell self-logged confirmations ('task') from
  // notifications meant to alert the user; title/url/priority/read_at give
  // click-through destinations.
  const notifications = await NotificationRepo.listRecent(userId, 30);
  return { count, notifications };
}

// Columns added by migration 20261205000000_notifications_push. Until it is applied
// the extended INSERT is rejected by the repo (returns null); remember that for a while
// so every notification doesn't pay for a failing statement first.
let extendedColumns = true;
let extendedRetryAt = 0;
const hasExtras = (x) => Boolean(x && (x.title || x.url || x.priority || x.dedupeKey || x.relatedType || x.relatedId));

async function insertExtended(userId, text, notifType, cat, source, extra) {
  if (!extendedColumns && Date.now() < extendedRetryAt) return undefined;
  const dedupe = extra.dedupeKey ? String(extra.dedupeKey).slice(0, 120) : null;
  const res = await NotificationRepo.insertExtended({
    userId,
    message: text,
    type: notifType,
    category: cat,
    source: source ? String(source).slice(0, 32) : null,
    title: extra.title ? String(extra.title).slice(0, 120) : null,
    url: extra.url ? String(extra.url).slice(0, 255) : null,
    priority: ['low', 'normal', 'high'].includes(extra.priority) ? extra.priority : 'normal',
    dedupeKey: dedupe,
    relatedType: extra.relatedType ? String(extra.relatedType).slice(0, 32) : null,
    relatedId: Number.isInteger(extra.relatedId) ? extra.relatedId : null,
  });
  if (res === null) {
    extendedColumns = false;
    extendedRetryAt = Date.now() + 5 * 60 * 1000;
    return undefined; // fall back to the legacy INSERT below
  }
  extendedColumns = true;
  if (res.duplicate) return { category: cat, id: null, duplicate: true };
  return { category: cat, id: res.id };
}

async function createNotification(userId, text, type, category, source = null, extra = null) {
  const cat = CATEGORIES.includes(String(category).toUpperCase())
    ? String(category).toUpperCase() : 'SYSTEM';
  const notifType = TYPES.includes(String(type)) ? String(type) : 'info';
  if (hasExtras(extra)) {
    const done = await insertExtended(userId, text, notifType, cat, source, extra);
    if (done) return done;
  }
  const { id } = await NotificationRepo.insertBasic({
    userId,
    message: text,
    type: notifType,
    category: cat,
    source: source ? String(source).slice(0, 32) : null,
  });
  return { category: cat, id };
}

async function markRead(id, userId) {
  return NotificationRepo.markRead(id, userId);
}

async function markAllRead(userId) {
  await NotificationRepo.markAllRead(userId);
}

async function unreadCount(userId) {
  return Number(await NotificationRepo.countUnread(userId)) || 0;
}

/**
 * Cursor-paginated history (newest first). `beforeId` is the id of the last row of the
 * previous page; ids grow with time, so this is stable while new rows arrive.
 * @param {number} userId
 * @param {{ limit?: number, beforeId?: number|null, unreadOnly?: boolean, category?: string|null }} [opts]
 */
async function listHistory(userId, { limit = 20, beforeId = null, unreadOnly = false, category = null } = {}) {
  const take = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const rows = await NotificationRepo.list({ userId, take: take + 1, beforeId, unreadOnly, category });
  const hasMore = rows.length > take;
  const items = hasMore ? rows.slice(0, take) : rows;
  return { items, nextCursor: hasMore ? items[items.length - 1].id : null };
}

module.exports = { getNotifications, createNotification, markRead, markAllRead, unreadCount, listHistory, CATEGORIES };
