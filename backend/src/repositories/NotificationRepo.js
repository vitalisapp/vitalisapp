// notifications — in-app notification rows.
//
// The push migration (20261205000000_notifications_push) added title/url/
// priority/read_at/dedupe_key/related_*. Reads and writes fall back to the
// original columns when it has not been applied yet, so notifications keep
// working during a staggered deploy.
const { client, inTx, deleteBatch, isMissingColumn, isUniqueViolation } = require('./_helpers');

const LEGACY_SELECT = {
  id: true, user_id: true, message: true, type: true, category: true, source: true, is_read: true, created_at: true,
};
const EXTENDED_SELECT = { ...LEGACY_SELECT, title: true, url: true, priority: true, read_at: true,
  related_type: true, related_id: true };

async function countUnread(userId, tx) {
  return client(tx).notifications.count({ where: { user_id: userId, is_read: false } });
}

/** Unread notifications from one source (e.g. scheduled reminders). */
async function countUnreadBySource(userId, source, tx) {
  return client(tx).notifications.count({ where: { user_id: userId, is_read: false, source } });
}

/**
 * Newest-first page by id. Callers ask for `take` = limit + 1 so they can tell
 * whether another page exists.
 * @param {{ userId:number, take:number, beforeId?:number|null, unreadOnly?:boolean, category?:string|null }} q
 */
async function list({ userId, take, beforeId = null, unreadOnly = false, category = null }, tx) {
  const where = { user_id: userId };
  if (beforeId) where.id = { lt: beforeId };
  if (unreadOnly) where.is_read = false;
  if (category) where.category = category;
  const run = (select) => client(tx).notifications.findMany({ where, select, orderBy: { id: 'desc' }, take });
  try {
    return await run(EXTENDED_SELECT);
  } catch (e) {
    if (!isMissingColumn(e)) throw e;
    return run(LEGACY_SELECT);
  }
}

/** Latest `take` notifications ordered by created_at (id as tie-break). */
async function listRecent(userId, take, tx) {
  const run = (select) => client(tx).notifications.findMany({
    where: { user_id: userId }, select, orderBy: [{ created_at: 'desc' }, { id: 'desc' }], take,
  });
  try {
    return await run(EXTENDED_SELECT);
  } catch (e) {
    if (!isMissingColumn(e)) throw e;
    return run(LEGACY_SELECT);
  }
}

/**
 * Insert with the push-migration columns. Returns { id }, or
 * { id: null, duplicate: true } when the user's dedupeKey already exists (the
 * old INSERT IGNORE behaviour), or null when those columns do not exist yet so
 * the caller can retry with insertBasic.
 */
async function insertExtended(row, tx) {
  try {
    const created = await client(tx).notifications.create({
      data: {
        user_id: row.userId, message: row.message, type: row.type, category: row.category,
        source: row.source, title: row.title, url: row.url, priority: row.priority,
        dedupe_key: row.dedupeKey, related_type: row.relatedType, related_id: row.relatedId,
      },
      select: { id: true },
    });
    return { id: created.id };
  } catch (e) {
    if (row.dedupeKey && isUniqueViolation(e)) return { id: null, duplicate: true };
    if (isMissingColumn(e)) return null;
    throw e;
  }
}

/** Insert with only the original columns. Returns { id }. */
async function insertBasic({ userId, message, type, category, source = null }, tx) {
  const created = await client(tx).notifications.create({
    data: { user_id: userId, message, type, category, ...(source ? { source } : {}) },
    select: { id: true },
  });
  return { id: created.id };
}

/** Mark one of the user's notifications read. Returns whether a row matched. */
async function markRead(id, userId, tx) {
  return inTx(tx, async (t) => {
    const { count } = await t.notifications.updateMany({ where: { id, user_id: userId }, data: { is_read: true } });
    try {
      await t.notifications.updateMany({ where: { id, user_id: userId, read_at: null }, data: { read_at: new Date() } });
    } catch (e) {
      if (!isMissingColumn(e)) throw e; // pre-migration: no read_at
    }
    return count > 0;
  });
}

async function markAllRead(userId, tx) {
  return inTx(tx, async (t) => {
    try {
      await t.notifications.updateMany({
        where: { user_id: userId, is_read: false, read_at: null }, data: { read_at: new Date() },
      });
    } catch (e) {
      if (!isMissingColumn(e)) throw e;
    }
    await t.notifications.updateMany({ where: { user_id: userId, is_read: false }, data: { is_read: true } });
  });
}

/** Retention: delete up to `limit` notifications older than `cutoff` (optionally only read ones). */
async function purgeOlderThan(cutoff, { readOnly = false, limit }, tx) {
  const where = { created_at: { lt: cutoff }, ...(readOnly ? { is_read: true } : {}) };
  return deleteBatch(client(tx).notifications, where, limit);
}

module.exports = { purgeOlderThan, countUnread, countUnreadBySource, list, listRecent, insertExtended, insertBasic, markRead, markAllRead };
