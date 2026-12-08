// notifications — in-app notification rows.
//
// The push migration (20261205000000_notifications_push) added title/url/
// priority/read_at/dedupe_key/related_*. Reads and writes fall back to the
// original columns when it has not been applied yet, so notifications keep
// working during a staggered deploy.
const { client, query, Prisma, inTx, deleteBatch, isMissingColumn, isUniqueViolation } = require('./_helpers');

// (user_id, created_at): added by 20261208150000_notifications_keyset_index.
const KEYSET_INDEX = 'idx_notifications_user_created';
// MySQL 1176 "Key '...' doesn't exist in table" / 1054 unknown column, as surfaced by Prisma raw queries.
const rawCode = (e) => String(e?.meta?.code ?? e?.code ?? e?.errno ?? '');
const isMissingIndex = (e) => rawCode(e) === '1176' || /doesn't exist in table|ER_KEY_DOES_NOT_EXITS/i.test(String(e?.message || ''));
const isRawMissingColumn = (e) => rawCode(e) === '1054' || /unknown column/i.test(String(e?.message || ''));

const LEGACY_SELECT = {
  id: true, user_id: true, message: true, type: true, category: true, source: true, is_read: true, created_at: true,
};
const EXTENDED_SELECT = { ...LEGACY_SELECT, title: true, url: true, priority: true, read_at: true,
  related_type: true, related_id: true };

async function countUnread(userId, tx) {
  return client(tx).notifications.count({ where: { user_id: userId, is_read: false } });
}

/** Unread notifications created in [from, to) (index range scan on user_id, is_read, created_at). */
async function countUnreadBetween(userId, from, to, tx) {
  return client(tx).notifications.count({ where: { user_id: userId, is_read: false, created_at: { gte: from, lt: to } } });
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

/**
 * One page of the keyset-paginated list, newest first (created_at DESC, id DESC).
 * The cursor is the last row of the previous page; the (created_at, id) pair is unique, so pages never
 * overlap or skip. Ownership, status, category, date range and cursor are all in the WHERE of ONE
 * query; callers pass take = limit + 1 to learn whether another page exists.
 *
 * Raw SQL (every value bound as a parameter) only because Prisma cannot emit an index hint. Without
 * one MySQL's choice depends on the data distribution: measured, it picked either the covering
 * (user_id, is_read, created_at) index + a filesort of every row the user owns, or the global
 * created_at index. The hinted index delivers rows already in order, so only `take` rows are read.
 * @param {{ userId:number, take:number, cursor?:{created_at:Date|null,id:number}|null,
 *   status?:'all'|'unread'|'read', category?:string|null, from?:Date|null, to?:Date|null }} q
 */
async function page({ userId, take, cursor = null, status = 'all', category = null, from = null, to = null }, tx) {
  const conds = [Prisma.sql`user_id = ${userId}`];
  if (status === 'unread') conds.push(Prisma.sql`is_read = 0`);
  else if (status === 'read') conds.push(Prisma.sql`is_read = 1`);
  if (category) conds.push(Prisma.sql`category = ${category}`);
  if (from) conds.push(Prisma.sql`created_at >= ${from}`);
  if (to) conds.push(Prisma.sql`created_at < ${to}`);
  if (cursor) {
    conds.push(cursor.created_at
      ? Prisma.sql`(created_at < ${cursor.created_at} OR (created_at = ${cursor.created_at} AND id < ${cursor.id}))`
      : Prisma.sql`(created_at IS NULL AND id < ${cursor.id})`);
  }
  // Fixed whitelist: names are never built from input.
  const hint = category && status === 'all' ? 'idx_user_cat_created'
    : !category && status !== 'all' ? 'idx_notifications_user_read_created'
      : !category ? KEYSET_INDEX : null;
  const run = async (cols, useHint) => {
    const from_ = useHint && hint ? Prisma.sql`notifications FORCE INDEX (${Prisma.raw(hint)})` : Prisma.sql`notifications`;
    const rows = await query(tx, Prisma.sql`SELECT ${Prisma.raw(cols.join(', '))} FROM ${from_}
      WHERE ${Prisma.join(conds, ' AND ')} ORDER BY created_at DESC, id DESC LIMIT ${take}`);
    // is_read is TINYINT(1): hand callers the boolean Prisma's own reads give.
    return rows.map((r) => ({ ...r, is_read: r.is_read === null ? null : Boolean(r.is_read) }));
  };
  const attempt = async (cols) => {
    try {
      return await run(cols, true);
    } catch (e) {
      if (isMissingIndex(e)) return run(cols, false); // keyset-index migration not applied yet
      throw e;
    }
  };
  try {
    return await attempt(Object.keys(EXTENDED_SELECT));
  } catch (e) {
    if (!isMissingColumn(e) && !isRawMissingColumn(e)) throw e;
    return attempt(Object.keys(LEGACY_SELECT));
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
      select: { id: true, created_at: true },
    });
    return { id: created.id, created_at: created.created_at };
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
    select: { id: true, created_at: true },
  });
  return { id: created.id, created_at: created.created_at };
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

module.exports = { purgeOlderThan, countUnread, countUnreadBetween, countUnreadBySource, list, page, listRecent, insertExtended, insertBasic, markRead, markAllRead };
