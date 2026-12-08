// activityShare.service.js — sharing a finished run: public link, Messenger card, read-only views.
//
// Rules this file enforces (the controller only wires HTTP):
//   * Activities are private by default. A share row exists only because the owner asked for one.
//   * Ownership is checked in SQL (user_id = ?) before any share is created or revoked.
//   * Every shared payload is built from sanitizeRoute() output; the stored track never leaves.
//   * Distance / duration / calories always come from the saved row, never from the client.
//   * A shared activity is a message, not a copy: nothing is written to the recipient's activity_logs.
const crypto = require('crypto');
const db = require('../config/db');
const { AppError } = require('../utils/errors');
const { sanitizeRoute, boundsOf } = require('../utils/routePrivacy');

const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;
const newToken = () => crypto.randomBytes(32).toString('base64url'); // 256-bit, 43 chars

const isoFromTs = (ts) => {
  const n = Number(ts);
  return Number.isFinite(n) && n > 0 ? new Date(n * 1000).toISOString() : null;
};

const ACTIVITY_COLS = `a.id, a.user_id, a.duration, a.distance, a.pace, a.calories, a.calories_source,
  a.is_gps, a.route, UNIX_TIMESTAMP(a.created_at) AS ts`;

// Day-part title. The server has no viewer time zone, so the client re-derives the
// friendly "Morning Run" from `created_at`; this neutral title is the fallback.
const activityTitle = () => 'Run';

/** Public/shared representation. Contains NO coordinates beyond the sanitized segments. */
function buildPayload(a, { hideEndpoints, ownerName = null }) {
  const route = sanitizeRoute(a.is_gps === 0 ? null : a.route, { hideEndpoints: Boolean(hideEndpoints) });
  const distance = Number(a.distance) || 0;
  const duration = Number(a.duration) || 0;
  return {
    name: activityTitle(),
    created_at: isoFromTs(a.ts),
    distance_km: Math.round(distance * 100) / 100,
    duration_s: duration,
    pace: distance > 0 && duration > 0 ? a.pace || null : null, // no pace without distance
    calories: a.calories == null ? null : Number(a.calories),
    calories_source: a.calories_source === 'measured' ? 'measured' : 'estimated',
    route_segments: route.segments,
    route_bounds: boundsOf(route.segments),
    route_available: route.segments.length > 0,
    route_hidden: route.hidden, // part of the route was removed for privacy
    route_unavailable_reason: route.segments.length > 0 ? null : route.available ? 'privacy' : 'no_gps',
    owner_name: ownerName,
  };
}

async function findOwnedActivity(userId, activityId) {
  const [[row]] = await db.execute(
    `SELECT ${ACTIVITY_COLS} FROM activity_logs a WHERE a.id = ? AND a.user_id = ? LIMIT 1`,
    [activityId, userId],
  );
  return row || null;
}

async function requireOwnedActivity(userId, activityId) {
  const row = await findOwnedActivity(userId, activityId);
  // 404 (not 403) for someone else's id so ids cannot be probed.
  if (!row) throw new AppError('Activity not found', 404, 'ACTIVITY_NOT_FOUND');
  return row;
}

/** Owner-only payload for previews/downloads (no share row needed). Same sanitizer as shared views. */
async function getOwnerPreview(userId, activityId, { hideEndpoints = true } = {}) {
  const a = await requireOwnedActivity(userId, activityId);
  return buildPayload(a, { hideEndpoints });
}

// ─── Public link ───────────────────────────────────────────────────────────

async function findActiveLink(activityId) {
  const [[row]] = await db.execute(
    `SELECT id, token, hide_endpoints FROM activity_shares
     WHERE activity_id = ? AND kind = 'link' AND revoked_at IS NULL ORDER BY id DESC LIMIT 1`,
    [activityId],
  );
  return row || null;
}

const linkView = (row) => (row
  ? { active: true, token: row.token, hide_endpoints: Boolean(row.hide_endpoints) }
  : { active: false, token: null, hide_endpoints: true });

async function getLinkStatus(userId, activityId) {
  await requireOwnedActivity(userId, activityId);
  return linkView(await findActiveLink(activityId));
}

/** Idempotent: returns the existing active link, creating one only when none exists. */
async function enableLink(userId, activityId, { hideEndpoints = true } = {}) {
  await requireOwnedActivity(userId, activityId);
  const hide = hideEndpoints ? 1 : 0;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    // Lock the activity row so two simultaneous taps cannot create two active links.
    await conn.execute('SELECT id FROM activity_logs WHERE id = ? AND user_id = ? FOR UPDATE', [activityId, userId]);
    const [[existing]] = await conn.execute(
      `SELECT id, token, hide_endpoints FROM activity_shares
       WHERE activity_id = ? AND kind = 'link' AND revoked_at IS NULL ORDER BY id DESC LIMIT 1`,
      [activityId],
    );
    /** @type {any} */
    let row = existing;
    if (!row) {
      const token = newToken();
      await conn.execute(
        `INSERT INTO activity_shares (activity_id, user_id, kind, token, hide_endpoints) VALUES (?, ?, 'link', ?, ?)`,
        [activityId, userId, token, hide],
      );
      row = { token, hide_endpoints: hide };
    } else if (Number(row.hide_endpoints) !== hide) {
      await conn.execute('UPDATE activity_shares SET hide_endpoints = ? WHERE id = ?', [hide, row.id]);
      row = { ...row, hide_endpoints: hide };
    }
    await conn.commit();
    return linkView(row);
  } catch (e) {
    try { await conn.rollback(); } catch { /* connection already gone */ }
    throw e;
  } finally {
    conn.release();
  }
}

/** Revokes every active public link for the activity. Messenger cards are separate (see below). */
async function revokeLink(userId, activityId) {
  await requireOwnedActivity(userId, activityId);
  const [res] = await db.execute(
    `UPDATE activity_shares SET revoked_at = NOW()
     WHERE activity_id = ? AND user_id = ? AND kind = 'link' AND revoked_at IS NULL`,
    [activityId, userId],
  );
  return { revoked: res.affectedRows > 0 };
}

/**
 * Resolve a public token.
 * @returns {Promise<{state:'ok', payload:any, shareId:number} | {state:'revoked'} | {state:'not_found'}>}
 */
async function resolvePublic(token) {
  if (typeof token !== 'string' || !TOKEN_RE.test(token)) return { state: 'not_found' };
  const [[row]] = await db.execute(
    `SELECT s.id, s.hide_endpoints, s.revoked_at, u.name AS owner_name, ${ACTIVITY_COLS}
       FROM activity_shares s
       JOIN activity_logs a ON a.id = s.activity_id
       JOIN users u ON u.id = s.user_id
      WHERE s.token = ? AND s.kind = 'link' LIMIT 1`,
    [token],
  );
  if (!row) return { state: 'not_found' };
  if (row.revoked_at) return { state: 'revoked' };
  // First name only: the page needs a human touch, not the full account name.
  const firstName = row.owner_name ? String(row.owner_name).trim().split(/\s+/)[0] : null;
  return { state: 'ok', shareId: row.id, payload: buildPayload(row, { hideEndpoints: row.hide_endpoints, ownerName: firstName }) };
}

// ─── Messenger ─────────────────────────────────────────────────────────────

/** Short, safe text stored in messages.content so old clients and notifications still read well. */
function activityMessageText(a) {
  const km = (Number(a.distance) || 0).toFixed(2);
  return `Shared a run: ${km} km`;
}

/**
 * Share an activity into a conversation. One share row per (activity, recipient) is reused,
 * and `clientToken` makes a retried request return the original message instead of a duplicate.
 * @returns {Promise<{ messageId: number, duplicate: boolean, activity: any }>} id only; callers load the wire shape.
 */
async function shareToMessenger(userId, activityId, { receiverId, hideEndpoints = true, clientToken = null, replyToId = null }) {
  const messenger = require('./messenger.service'); // lazy: messenger.service imports this file
  if (Number(receiverId) === Number(userId)) {
    throw new AppError('Choose a friend to share with', 400, 'SHARE_SELF');
  }
  const activity = await requireOwnedActivity(userId, activityId);
  // Same rule as text messages: friends only. Checked before anything is written.
  if ((await messenger.getFriendStatus(userId, receiverId)) !== 'friends') {
    throw new AppError('You can only share with your friends', 403, 'NOT_FRIENDS');
  }
  const [[receiver]] = await db.execute('SELECT id FROM users WHERE id = ? LIMIT 1', [receiverId]);
  if (!receiver) throw new AppError('Recipient not found', 404, 'RECIPIENT_NOT_FOUND');

  if (clientToken) {
    const dup = await messenger.findByClientToken(userId, clientToken);
    if (dup) return { messageId: dup, duplicate: true, activity };
  }
  if (replyToId && !(await messenger.isInConversation(replyToId, userId, receiverId))) {
    throw new AppError('The message you are replying to is not in this conversation', 400, 'BAD_REPLY');
  }

  const hide = hideEndpoints ? 1 : 0;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[share]] = await conn.execute(
      `SELECT id FROM activity_shares
       WHERE activity_id = ? AND kind = 'messenger' AND recipient_id = ? AND revoked_at IS NULL LIMIT 1 FOR UPDATE`,
      [activityId, receiverId],
    );
    let shareId = share?.id;
    if (shareId) {
      await conn.execute('UPDATE activity_shares SET hide_endpoints = ? WHERE id = ?', [hide, shareId]);
    } else {
      const [ins] = await conn.execute(
        `INSERT INTO activity_shares (activity_id, user_id, kind, recipient_id, hide_endpoints) VALUES (?, ?, 'messenger', ?, ?)`,
        [activityId, userId, receiverId, hide],
      );
      shareId = ins.insertId;
    }
    const [msg] = await conn.execute(
      `INSERT INTO messages (sender_id, receiver_id, content, sent_at, is_read, message_type, activity_share_id, reply_to_id, client_token)
       VALUES (?, ?, ?, NOW(), 0, 'activity', ?, ?, ?)`,
      [userId, receiverId, activityMessageText(activity), shareId, replyToId || null, clientToken || null],
    );
    await conn.commit();
    return { messageId: msg.insertId, duplicate: false, activity };
  } catch (e) {
    try { await conn.rollback(); } catch { /* connection already gone */ }
    // Two concurrent retries with the same token: the loser returns the winner's row.
    if (e?.code === 'ER_DUP_ENTRY' && clientToken) {
      const dup = await messenger.findByClientToken(userId, clientToken);
      if (dup) return { messageId: dup, duplicate: true, activity };
    }
    throw e;
  } finally {
    conn.release();
  }
}

/**
 * Card data for a batch of messages (one query, sanitized). Returns Map<shareId, card>.
 * A revoked / deleted activity yields `{ available:false }` so the UI shows a tombstone.
 */
async function cardsForShares(shareIds) {
  const ids = [...new Set(shareIds.map(Number).filter((n) => Number.isInteger(n) && n > 0))];
  const out = new Map();
  if (!ids.length) return out;
  const [rows] = await db.query(
    `SELECT s.id AS share_id, s.hide_endpoints, s.revoked_at, ${ACTIVITY_COLS}
       FROM activity_shares s JOIN activity_logs a ON a.id = s.activity_id
      WHERE s.id IN (?)`,
    [ids],
  );
  for (const r of rows) {
    if (r.revoked_at) { out.set(r.share_id, { share_id: r.share_id, available: false }); continue; }
    const p = buildPayload(r, { hideEndpoints: r.hide_endpoints });
    out.set(r.share_id, {
      share_id: r.share_id,
      available: true,
      name: p.name,
      created_at: p.created_at,
      distance_km: p.distance_km,
      duration_s: p.duration_s,
      pace: p.pace,
      route_segments: p.route_segments,
      route_hidden: p.route_hidden,
      route_available: p.route_available,
    });
  }
  for (const id of ids) if (!out.has(id)) out.set(id, { share_id: id, available: false });
  return out;
}

/** Read-only view for the two people on a Messenger share (owner or recipient). */
async function getMessengerShareView(viewerId, shareId) {
  const [[row]] = await db.execute(
    `SELECT s.id, s.user_id, s.recipient_id, s.hide_endpoints, s.revoked_at, u.name AS owner_name, ${ACTIVITY_COLS}
       FROM activity_shares s
       JOIN activity_logs a ON a.id = s.activity_id
       JOIN users u ON u.id = s.user_id
      WHERE s.id = ? AND s.kind = 'messenger' LIMIT 1`,
    [shareId],
  );
  const allowed = row && (Number(row.user_id) === Number(viewerId) || Number(row.recipient_id) === Number(viewerId));
  if (!allowed) throw new AppError('Activity not found', 404, 'ACTIVITY_NOT_FOUND');
  if (row.revoked_at) throw new AppError('This activity is no longer shared', 410, 'SHARE_REVOKED');
  const firstName = row.owner_name ? String(row.owner_name).trim().split(/\s+/)[0] : null;
  return buildPayload(row, { hideEndpoints: row.hide_endpoints, ownerName: firstName });
}

module.exports = {
  TOKEN_RE, newToken, buildPayload, findOwnedActivity,
  getOwnerPreview, getLinkStatus, enableLink, revokeLink, resolvePublic,
  shareToMessenger, cardsForShares, getMessengerShareView, activityMessageText,
};
