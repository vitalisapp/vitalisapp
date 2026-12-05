// Retention + housekeeping for notifications and push devices. Runs once at boot
// (after a delay) and then every 6 hours; every statement is bounded by LIMIT so a
// large backlog is trimmed in small batches instead of one long table lock.
//
// Defaults (override with env, whole days):
//   NOTIFICATION_READ_RETENTION_DAYS=90   read notifications older than this are deleted
//   NOTIFICATION_MAX_RETENTION_DAYS=365   anything older is deleted, read or not
//   PUSH_DELIVERY_RETENTION_DAYS=30       per-device delivery log
//   PUSH_STALE_SUBSCRIPTION_DAYS=90       devices not seen for this long (or already failed)
// Disable entirely with NOTIFICATION_MAINTENANCE=false (also off when NODE_ENV=test).
const db = require('../config/db');

const EVERY_MS = 6 * 60 * 60 * 1000;
const FIRST_RUN_MS = 5 * 60 * 1000;
const BATCH = 1000;
const MAX_BATCHES = 20; // per statement per run

let timer = null;
let running = false;

function days(name, fallback) {
  const n = parseInt(process.env[name], 10);
  return Number.isFinite(n) && n >= 7 ? n : fallback; // never below a week: a typo must not wipe history
}

async function purge(sql, params) {
  let total = 0;
  for (let i = 0; i < MAX_BATCHES; i += 1) {
    const [res] = await db.execute(sql, params);
    const n = Number(res?.affectedRows) || 0;
    total += n;
    if (n < BATCH) break;
  }
  return total;
}

async function runOnce() {
  const readDays = days('NOTIFICATION_READ_RETENTION_DAYS', 90);
  const maxDays = Math.max(days('NOTIFICATION_MAX_RETENTION_DAYS', 365), readDays);
  const deliveryDays = days('PUSH_DELIVERY_RETENTION_DAYS', 30);
  const staleDays = days('PUSH_STALE_SUBSCRIPTION_DAYS', 90);
  const out = {};
  out.read = await purge(
    `DELETE FROM notifications WHERE is_read = TRUE AND created_at < DATE_SUB(NOW(), INTERVAL ${readDays} DAY) LIMIT ${BATCH}`, []);
  out.old = await purge(
    `DELETE FROM notifications WHERE created_at < DATE_SUB(NOW(), INTERVAL ${maxDays} DAY) LIMIT ${BATCH}`, []);
  try {
    out.deliveries = await purge(
      `DELETE FROM push_deliveries WHERE created_at < DATE_SUB(NOW(), INTERVAL ${deliveryDays} DAY) LIMIT ${BATCH}`, []);
    out.subscriptions = await purge(
      `DELETE FROM push_subscriptions WHERE last_seen_at < DATE_SUB(NOW(), INTERVAL ${staleDays} DAY) LIMIT ${BATCH}`, []);
    out.failedSubscriptions = await purge(
      `DELETE FROM push_subscriptions WHERE status <> 'active' AND last_seen_at < DATE_SUB(NOW(), INTERVAL 7 DAY) LIMIT ${BATCH}`, []);
  } catch (e) {
    if (!(e.errno === 1146 || e.code === 'ER_NO_SUCH_TABLE')) throw e; // push tables not migrated yet
  }
  return out;
}

async function tick() {
  if (running) return;
  running = true;
  try {
    const out = await runOnce();
    const total = Object.values(out).reduce((a, b) => a + b, 0);
    if (total) console.log('[notifications] retention cleanup:', out);
  } catch (e) {
    console.warn('[notifications] cleanup failed:', e.message);
  } finally {
    running = false;
  }
}

function start() {
  if (timer) return;
  if (process.env.NODE_ENV === 'test' || String(process.env.NOTIFICATION_MAINTENANCE).toLowerCase() === 'false') return;
  setTimeout(tick, FIRST_RUN_MS).unref?.();
  timer = setInterval(tick, EVERY_MS);
  timer.unref?.();
  console.log('   Notification cleanup: on (every 6h)');
}

function stop() {
  if (timer) clearInterval(timer);
  timer = null;
}

module.exports = { start, stop, tick, runOnce };
