// Notifications — business logic + DB access.
// SSE fan-out (client registry, broadcast, stream) stays in the controller.
const db = require('../config/db');

// ACTIVITY + PROGRESS: task notifications (utils/taskNotifications.js).
const CATEGORIES = ['TRAINING', 'ACTIVITY', 'NUTRITION', 'PROGRESS', 'RECOVERY', 'GOAL', 'SYSTEM', 'SOCIAL'];
const TYPES = ['info', 'success', 'warning', 'error'];

async function getNotifications(userId) {
  const [[result]] = await db.execute('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE', [userId]);
  let notifications;
  try {
    // `source` (migration 052) lets the client tell self-logged confirmations ('task')
    // from notifications meant to alert the user. title/url/priority/read_at come from
    // the notifications_push migration and give click-through destinations.
    [notifications] = await db.execute('SELECT id, user_id, message, type, category, source, title, url, priority, is_read, read_at, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30', [userId]);
  } catch (err) {
    if (err.code !== 'ER_BAD_FIELD_ERROR') throw err; // pre-migration
    try {
      [notifications] = await db.execute('SELECT id, user_id, message, type, category, source, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30', [userId]);
    } catch (err2) {
      if (err2.code !== 'ER_BAD_FIELD_ERROR') throw err2; // pre-052: no source column
      [notifications] = await db.execute('SELECT id, user_id, message, type, category, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30', [userId]);
    }
  }
  return { count: result.count, notifications };
}

// Row id of the notification just inserted (null when the driver gives none).
function insertIdOf(res) {
  const id = Number(res?.insertId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Columns added by migration 20261205000000_notifications_push. Until it is applied
// the extended INSERT fails with ER_BAD_FIELD_ERROR; remember that for a while so every
// notification doesn't pay for a failing statement first.
let extendedColumns = true;
let extendedRetryAt = 0;
const hasExtras = (x) => Boolean(x && (x.title || x.url || x.priority || x.dedupeKey || x.relatedType || x.relatedId));

async function insertExtended(userId, text, notifType, cat, source, extra) {
  if (!extendedColumns && Date.now() < extendedRetryAt) return undefined;
  const dedupe = extra.dedupeKey ? String(extra.dedupeKey).slice(0, 120) : null;
  try {
    const [res] = await db.execute(
      `INSERT ${dedupe ? 'IGNORE ' : ''}INTO notifications
         (user_id, message, type, category, source, title, url, priority, dedupe_key, related_type, related_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, text, notifType, cat, source ? String(source).slice(0, 32) : null,
        extra.title ? String(extra.title).slice(0, 120) : null,
        extra.url ? String(extra.url).slice(0, 255) : null,
        ['low', 'normal', 'high'].includes(extra.priority) ? extra.priority : 'normal',
        dedupe,
        extra.relatedType ? String(extra.relatedType).slice(0, 32) : null,
        Number.isInteger(extra.relatedId) ? extra.relatedId : null,
      ]
    );
    extendedColumns = true;
    // INSERT IGNORE affects 0 rows when the (user, dedupe_key) pair already exists.
    if (dedupe && Number(res?.affectedRows) === 0) return { category: cat, id: null, duplicate: true };
    return { category: cat, id: insertIdOf(res) };
  } catch (err) {
    if (err.code !== 'ER_BAD_FIELD_ERROR') throw err;
    extendedColumns = false;
    extendedRetryAt = Date.now() + 5 * 60 * 1000;
    return undefined; // fall back to the legacy INSERT chain below
  }
}

async function createNotification(userId, text, type, category, source = null, extra = null) {
  const cat = CATEGORIES.includes(String(category).toUpperCase())
    ? String(category).toUpperCase() : 'SYSTEM';
  const notifType = TYPES.includes(String(type)) ? String(type) : 'info';
  if (hasExtras(extra)) {
    const done = await insertExtended(userId, text, notifType, cat, source, extra);
    if (done) return done;
  }
  try {
    if (source) {
      try {
        const [res] = await db.execute(
          'INSERT INTO notifications (user_id, message, type, category, source) VALUES (?, ?, ?, ?, ?)',
          [userId, text, notifType, cat, String(source).slice(0, 32)]
        );
        return { category: cat, id: insertIdOf(res) };
      } catch (srcErr) {
        if (srcErr.code !== 'ER_BAD_FIELD_ERROR') throw srcErr; // pre-052: no source column
      }
    }
    const [res] = await db.execute(
      'INSERT INTO notifications (user_id, message, type, category) VALUES (?, ?, ?, ?)',
      [userId, text, notifType, cat]
    );
    return { category: cat, id: insertIdOf(res) };
  } catch (err) {
    // Pre-015 databases lack the category column — fall back gracefully
    if (err.code === 'ER_BAD_FIELD_ERROR') {
      const [res] = await db.execute(
        'INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)',
        [userId, text, notifType]
      );
      return { category: cat, id: insertIdOf(res) };
    } else throw err;
  }
}

async function markRead(id, userId) {
  let result;
  try {
    [result] = await db.execute('UPDATE notifications SET is_read = TRUE, read_at = COALESCE(read_at, NOW()) WHERE id = ? AND user_id = ?', [id, userId]);
  } catch (err) {
    if (err.code !== 'ER_BAD_FIELD_ERROR') throw err; // pre-migration: no read_at
    [result] = await db.execute('UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?', [id, userId]);
  }
  return result.affectedRows > 0;
}

async function markAllRead(userId) {
  try {
    await db.execute('UPDATE notifications SET is_read = TRUE, read_at = COALESCE(read_at, NOW()) WHERE user_id = ? AND is_read = FALSE', [userId]);
  } catch (err) {
    if (err.code !== 'ER_BAD_FIELD_ERROR') throw err;
    await db.execute('UPDATE notifications SET is_read = TRUE WHERE user_id = ?', [userId]);
  }
}

async function unreadCount(userId) {
  const [[row]] = await db.execute('SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = FALSE', [userId]);
  return Number(row.count) || 0;
}

/**
 * Cursor-paginated history (newest first). `beforeId` is the id of the last row of the
 * previous page; ids grow with time, so this is stable while new rows arrive.
 * @param {number} userId
 * @param {{ limit?: number, beforeId?: number|null, unreadOnly?: boolean, category?: string|null }} [opts]
 */
async function listHistory(userId, { limit = 20, beforeId = null, unreadOnly = false, category = null } = {}) {
  const where = ['user_id = ?'];
  const args = [userId];
  if (beforeId) { where.push('id < ?'); args.push(beforeId); }
  if (unreadOnly) where.push('is_read = FALSE');
  if (category) { where.push('category = ?'); args.push(category); }
  const take = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const sql = (cols) => `SELECT ${cols} FROM notifications WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT ${take + 1}`;
  let rows;
  try {
    [rows] = await db.execute(sql('id, user_id, message, type, category, source, title, url, priority, is_read, read_at, created_at'), args);
  } catch (err) {
    if (err.code !== 'ER_BAD_FIELD_ERROR') throw err; // pre-migration
    [rows] = await db.execute(sql('id, user_id, message, type, category, source, is_read, created_at'), args);
  }
  const hasMore = rows.length > take;
  const items = hasMore ? rows.slice(0, take) : rows;
  return { items, nextCursor: hasMore ? items[items.length - 1].id : null };
}

module.exports = { getNotifications, createNotification, markRead, markAllRead, unreadCount, listHistory, CATEGORIES };
