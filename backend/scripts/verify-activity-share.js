#!/usr/bin/env node
// scripts/verify-activity-share.js — end-to-end check of Messenger replies + activity sharing.
//
//   npm run verify:share
//
// Creates a THROWAWAY database on the configured MySQL server, applies every Prisma migration to
// it, runs the real services/controllers against it, then drops it. Your DB_NAME database (the
// live one, if .env points at it) is never read or written. Needs permission to CREATE DATABASE.
const path = require('path');
const fs = require('fs');
const assert = require('assert/strict');
const BACKEND = path.join(__dirname, '..');
require(path.join(BACKEND, 'src/config/loadEnv'));
const mysql = require(path.join(BACKEND, 'node_modules/mysql2/promise'));

const SCRATCH = `vitalis_e2e_${Date.now()}`;
const results = [];
const check = async (name, fn) => {
  try { await fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name + ' -> ' + (e.message || e)]); }
};

(async () => {
  const fs2 = require('fs');
  const sslCaRef = process.env.DB_SSL_CA || '';
  const ssl = process.env.DB_SSL_CA ? { ca: fs2.existsSync(sslCaRef) ? fs2.readFileSync(sslCaRef, 'utf8') : sslCaRef.replace(/\\n/g, '\n'), rejectUnauthorized: true } : undefined;
  const base = { host: process.env.DB_HOST, port: +process.env.DB_PORT || 3306, user: process.env.DB_USER, password: process.env.DB_PASS, ssl, multipleStatements: true };
  const admin = await mysql.createConnection(base);
  await admin.query(`CREATE DATABASE \`${SCRATCH}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  let cleanup = async () => { await admin.query(`DROP DATABASE IF EXISTS \`${SCRATCH}\``); await admin.end(); };
  try {
    const mdir = path.join(BACKEND, 'prisma/migrations');
    const dirs = fs.readdirSync(mdir).filter((d) => fs.existsSync(path.join(mdir, d, 'migration.sql'))).sort();
    const conn = await mysql.createConnection({ ...base, database: SCRATCH });
    for (const d of dirs) await conn.query(fs.readFileSync(path.join(mdir, d, 'migration.sql'), 'utf8'));
    console.log('scratch db ready with migrations:', dirs.join(', '));

    // Point the app's pool at the scratch DB BEFORE loading any service.
    process.env.DB_NAME = SCRATCH;
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test';
    const db = require(path.join(BACKEND, 'src/config/db'));
    const shares = require(path.join(BACKEND, 'src/services/activityShare.service'));
    const messenger = require(path.join(BACKEND, 'src/services/messenger.service'));

    const mkUser = async (n) => (await db.execute("INSERT INTO users (name, email, password) VALUES (?, ?, 'x')", [n, `${n.toLowerCase()}@t.test`]))[0].insertId;
    const A = await mkUser('Alice Runner'); const B = await mkUser('Bob'); const C = await mkUser('Carol');
    await db.execute("INSERT INTO friendships (user_id, friend_id, status) VALUES (?, ?, 'accepted')", [A, B]);
    const HOME = [14.6, 121.0];
    const track = Array.from({ length: 300 }, (_, i) => [HOME[0] + i * 0.0001, HOME[1]]);
    const act = async (uid, route) => (await db.execute(
      'INSERT INTO activity_logs (user_id, duration, distance, pace, calories, is_gps, route) VALUES (?, 1800, 5.24, ?, 320, 1, ?)',
      [uid, '5\'43"', route == null ? null : JSON.stringify(route)]))[0].insertId;
    const aAct = await act(A, track); const cAct = await act(C, track); const aNoGps = await act(A, null);

    let token; let shareMsgId; let shareId;
    await check('owner enables link; token is 43 url-safe chars', async () => {
      const l = await shares.enableLink(A, aAct, { hideEndpoints: true });
      assert.match(l.token, /^[A-Za-z0-9_-]{43}$/); token = l.token;
    });
    await check('enabling again is idempotent (same token, one row)', async () => {
      const l = await shares.enableLink(A, aAct, { hideEndpoints: true });
      assert.equal(l.token, token);
      const [[{ n }]] = await db.execute("SELECT COUNT(*) n FROM activity_shares WHERE activity_id=? AND kind='link'", [aAct]);
      assert.equal(Number(n), 1);
    });
    await check('concurrent enable calls still create exactly one link', async () => {
      await Promise.all([shares.enableLink(A, aNoGps), shares.enableLink(A, aNoGps), shares.enableLink(A, aNoGps)]);
      const [[{ n }]] = await db.execute("SELECT COUNT(*) n FROM activity_shares WHERE activity_id=? AND kind='link' AND revoked_at IS NULL", [aNoGps]);
      assert.equal(Number(n), 1);
    });
    await check('IDOR: another user cannot enable/revoke/read link of my activity', async () => {
      await assert.rejects(shares.enableLink(B, aAct), /not found/i);
      await assert.rejects(shares.revokeLink(B, aAct), /not found/i);
      await assert.rejects(shares.getLinkStatus(B, aAct), /not found/i);
    });
    await check('public payload: stats from DB, protected start/end coordinates absent', async () => {
      const r = await shares.resolvePublic(token);
      assert.equal(r.state, 'ok');
      const j = JSON.stringify(r.payload);
      assert.ok(!j.includes('[14.6,121]'), 'start coordinate leaked');
      assert.equal(r.payload.distance_km, 5.24); assert.equal(r.payload.duration_s, 1800);
      assert.equal(r.payload.route_hidden, true); assert.equal(r.payload.route_available, true);
      assert.ok(!('user_id' in r.payload) && !('email' in r.payload));
      assert.equal(r.payload.owner_name, 'Alice');
    });
    await check('no-GPS activity: route-unavailable, nothing fabricated', async () => {
      const [[row]] = await db.execute("SELECT token FROM activity_shares WHERE activity_id=? AND kind='link'", [aNoGps]);
      const r = await shares.resolvePublic(row.token);
      assert.equal(r.payload.route_available, false); assert.equal(r.payload.route_unavailable_reason, 'no_gps');
      assert.deepEqual(r.payload.route_segments, []);
    });
    await check('invalid / unknown tokens are not_found', async () => {
      assert.equal((await shares.resolvePublic('short')).state, 'not_found');
      assert.equal((await shares.resolvePublic('A'.repeat(43))).state, 'not_found');
    });

    await check('share to friend creates activity message; recipient history is NOT changed', async () => {
      const before = (await db.execute('SELECT COUNT(*) n FROM activity_logs WHERE user_id=?', [B]))[0][0].n;
      const r = await shares.shareToMessenger(A, aAct, { receiverId: B, hideEndpoints: true, clientToken: 'tok-aaaa-0001' });
      shareMsgId = r.messageId; assert.equal(r.duplicate, false);
      const after = (await db.execute('SELECT COUNT(*) n FROM activity_logs WHERE user_id=?', [B]))[0][0].n;
      assert.equal(Number(before), Number(after));
    });
    await check('retry with same client token returns the SAME message (no duplicate)', async () => {
      const r = await shares.shareToMessenger(A, aAct, { receiverId: B, clientToken: 'tok-aaaa-0001' });
      assert.equal(r.duplicate, true); assert.equal(r.messageId, shareMsgId);
      const [[{ n }]] = await db.execute("SELECT COUNT(*) n FROM messages WHERE message_type='activity'");
      assert.equal(Number(n), 1);
    });
    await check('sharing someone else\'s activity is rejected (404)', async () => {
      await assert.rejects(shares.shareToMessenger(A, cAct, { receiverId: B }), /not found/i);
      await assert.rejects(shares.shareToMessenger(C, aAct, { receiverId: B }), /not found/i);
    });
    await check('sharing to a non-friend is rejected (403)', async () => {
      await assert.rejects(shares.shareToMessenger(A, aAct, { receiverId: C }), /friends/i);
    });
    await check('chat history shows an activity card with sanitized route for the recipient', async () => {
      const msgs = await messenger.getMessagesBetween(B, A, { limit: 50 });
      const m = msgs.find((x) => x.message_type === 'activity');
      assert.ok(m && m.activity.available); shareId = m.activity.share_id;
      assert.equal(m.activity.distance_km, 5.24); assert.equal(m.isMe, 0);
      assert.ok(!JSON.stringify(m).includes('[14.6,121]'));
    });
    await check('recipient can open read-only view; outsider cannot', async () => {
      const v = await shares.getMessengerShareView(B, shareId); assert.equal(v.distance_km, 5.24);
      await shares.getMessengerShareView(A, shareId);
      await assert.rejects(shares.getMessengerShareView(C, shareId), /not found/i);
    });

    let textId;
    await check('reply to a text message stores reply_to and returns a preview', async () => {
      const t = await messenger.createMessage(A, B, 'hello there');
      textId = t.id;
      const r = await messenger.createMessage(B, A, 'hi back', { replyToId: t.id });
      assert.equal(r.reply_to.id, t.id); assert.equal(r.reply_to.content, 'hello there');
      assert.equal(String(r.reply_to.sender_id), String(A));
      const hist = await messenger.getMessagesBetween(A, B, { limit: 50 });
      assert.equal(hist.find((x) => x.id === r.id).reply_to.content, 'hello there');
    });
    await check('reply to an activity message shows a tombstone-safe preview', async () => {
      const r = await messenger.createMessage(B, A, 'nice run!', { replyToId: shareMsgId });
      assert.equal(r.reply_to.type, 'activity'); assert.equal(r.reply_to.content, 'Shared a run');
    });
    await check('reply to a message from ANOTHER conversation is rejected', async () => {
      await db.execute("INSERT INTO friendships (user_id, friend_id, status) VALUES (?, ?, 'accepted')", [B, C]);
      const other = await messenger.createMessage(B, C, 'secret to carol');
      await assert.rejects(messenger.createMessage(A, B, 'sneaky', { replyToId: other.id }), /not in this conversation/i);
    });
    await check('forged reply_to_id inserted directly never leaks text across conversations', async () => {
      const [[{ id: otherId }]] = await db.execute("SELECT id FROM messages WHERE content='secret to carol'");
      const [ins] = await db.execute("INSERT INTO messages (sender_id, receiver_id, content, reply_to_id) VALUES (?, ?, 'x', ?)", [A, B, otherId]);
      const m = await messenger.getWireMessageById(ins.insertId, B);
      assert.equal(m.reply_to.deleted, true); assert.ok(!JSON.stringify(m).includes('secret to carol'));
    });
    await check('text send retry with client_token is idempotent', async () => {
      const a = await messenger.createMessage(A, B, 'once', { clientToken: 'send-token-1' });
      const b = await messenger.createMessage(A, B, 'once', { clientToken: 'send-token-1' });
      assert.equal(a.id, b.id); assert.equal(b.duplicate, true);
    });
    await check('old-style text messages still load with message_type=text', async () => {
      await db.execute("INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, 'legacy')", [B, A]);
      const hist = await messenger.getMessagesBetween(A, B, { limit: 100 });
      const l = hist.find((x) => x.content === 'legacy'); assert.equal(l.message_type, 'text'); assert.ok(!l.reply_to && !l.activity);
    });

    // HTTP: public JSON, PNG, OG page
    const express = require(path.join(BACKEND, 'node_modules/express'));
    const request = require(path.join(BACKEND, 'node_modules/supertest'));
    const app = express(); app.set('trust proxy', 1);
    app.use('/api/public', require(path.join(BACKEND, 'src/routes/public.routes')));
    app.get('/share/activity/:token', require(path.join(BACKEND, 'src/controllers/activityShare.controller')).publicPage);
    app.use(require(path.join(BACKEND, 'src/middleware/errorHandler')));
    await check('HTTP: public JSON works without login', async () => {
      const r = await request(app).get(`/api/public/activity/${token}`); assert.equal(r.status, 200); assert.equal(r.body.distance_km, 5.24);
    });
    await check('HTTP: PNG is a real 1200x630 image', async () => {
      const r = await request(app).get(`/api/public/activity/${token}/image.png`).buffer(true).parse((res, cb) => { const d = []; res.on('data', (c) => d.push(c)); res.on('end', () => cb(null, Buffer.concat(d))); });
      assert.equal(r.status, 200); assert.equal(r.headers['content-type'], 'image/png');
      const sharp = require(path.join(BACKEND, 'node_modules/sharp'));
      const meta = await sharp(r.body).metadata(); assert.equal(meta.width, 1200); assert.equal(meta.height, 630);
      if (process.env.OUT_PNG) fs.writeFileSync(process.env.OUT_PNG, r.body);
      const p = await request(app).get(`/api/public/activity/${token}/image.png?format=portrait`).buffer(true).parse((res, cb) => { const d = []; res.on('data', (c) => d.push(c)); res.on('end', () => cb(null, Buffer.concat(d))); });
      const pm = await sharp(p.body).metadata(); assert.equal(pm.width, 1080); assert.equal(pm.height, 1350);
      if (process.env.OUT_PNG) fs.writeFileSync(process.env.OUT_PNG.replace('.png', '-portrait.png'), p.body);
    });
    await check('HTTP: OG tags are in the initial HTML', async () => {
      const r = await request(app).get(`/share/activity/${token}`);
      assert.equal(r.status, 200);
      for (const t of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type']) assert.ok(r.text.includes(`property="${t}"`), t);
      assert.ok(r.text.includes('5.24 km completed in 30 minutes'));
      assert.ok(!r.text.includes('14.6'));
    });
    await check('owner revokes -> public JSON 410, image 410, page 410 (no OG image)', async () => {
      assert.equal((await shares.revokeLink(A, aAct)).revoked, true);
      assert.equal((await request(app).get(`/api/public/activity/${token}`)).status, 410);
      assert.equal((await request(app).get(`/api/public/activity/${token}/image.png`)).status, 410);
      const p = await request(app).get(`/share/activity/${token}`); assert.equal(p.status, 410); assert.ok(!p.text.includes('og:image'));
    });
    await check('HTTP: unknown token -> 404, malformed -> 400', async () => {
      assert.equal((await request(app).get(`/api/public/activity/${'B'.repeat(43)}`)).status, 404);
      assert.equal((await request(app).get('/api/public/activity/nope')).status, 400);
    });
    await check('after link revoked, a NEW link gets a different token (old stays dead)', async () => {
      const l = await shares.enableLink(A, aAct, {}); assert.notEqual(l.token, token);
      assert.equal((await shares.resolvePublic(token)).state, 'revoked');
    });
    await check('deleting the activity cascades: card becomes unavailable, public link not_found', async () => {
      const t2 = (await shares.getLinkStatus(A, aAct)).token;
      await db.execute('DELETE FROM activity_logs WHERE id=?', [aAct]);
      assert.equal((await shares.resolvePublic(t2)).state, 'not_found');
      const hist = await messenger.getMessagesBetween(B, A, { limit: 100 });
      const m = hist.find((x) => x.message_type === 'activity'); assert.equal(m.activity.available, false);
    });
    await db.end?.();
  } catch (e) {
    results.push(['FAIL', 'SETUP/CRASH -> ' + (e.stack || e)]);
  } finally {
    await cleanup();
    console.log('scratch db dropped');
    for (const [s, n] of results) console.log(s, n);
    const failed = results.filter((r) => r[0] === 'FAIL').length;
    console.log(`\n${results.length - failed}/${results.length} passed`);
    process.exit(failed ? 1 : 0);
  }
})();
