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
    // from notifications meant to alert the user.
    [notifications] = await db.execute('SELECT id, user_id, message, type, category, source, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30', [userId]);
  } catch (err) {
    if (err.code !== 'ER_BAD_FIELD_ERROR') throw err; // pre-052: no source column
    [notifications] = await db.execute('SELECT id, user_id, message, type, category, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30', [userId]);
  }
  return { count: result.count, notifications };
}

// Row id of the notification just inserted (null when the driver gives none).
function insertIdOf(res) {
  const id = Number(res?.insertId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function createNotification(userId, text, type, category, source = null) {
  const cat = CATEGORIES.includes(String(category).toUpperCase())
    ? String(category).toUpperCase() : 'SYSTEM';
  const notifType = TYPES.includes(String(type)) ? String(type) : 'info';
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
  const [result] = await db.execute('UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?', [id, userId]);
  return result.affectedRows > 0;
}

async function markAllRead(userId) {
  await db.execute('UPDATE notifications SET is_read = TRUE WHERE user_id = ?', [userId]);
}

module.exports = { getNotifications, createNotification, markRead, markAllRead };
