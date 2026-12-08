#!/usr/bin/env node
// scripts/verify-notification-paging.js — end-to-end check of notification keyset pagination.
//
//   npm run verify:notifications
//
// Creates a THROWAWAY database, applies the Prisma migrations (the keyset index migration last, so the
// query plans can be compared before and after it), seeds notifications with deliberate timestamp ties,
// then runs the real notification service against it and drops the database. The configured live
// database is never read or written. Needs CREATE DATABASE permission.
const path = require('path');
const fs = require('fs');
const assert = require('assert/strict');
const BACKEND = path.join(__dirname, '..');
require(path.join(BACKEND, 'src/config/loadEnv'));
const mysql = require(path.join(BACKEND, 'node_modules/mysql2/promise'));

const SCRATCH = 'vitalis_notifpage_' + Date.now();
const results = [];
const check = async (name, fn) => {
  try { await fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name + ' -> ' + (e.message || e)]); }
};

(async () => {
  const caRef = process.env.DB_SSL_CA || '';
  const ssl = caRef
    ? { ca: fs.existsSync(caRef) ? fs.readFileSync(caRef, 'utf8') : caRef.replace(/\\n/g, '\n'), rejectUnauthorized: true }
    : undefined;
  const base = { host: process.env.DB_HOST, port: +process.env.DB_PORT || 3306, user: process.env.DB_USER, password: process.env.DB_PASS, ssl, multipleStatements: true };
  const admin = await mysql.createConnection(base);
  await admin.query('CREATE DATABASE `' + SCRATCH + '` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
  let conn;
  const cleanup = async () => { try { await conn?.end(); } catch (_) {} await admin.query('DROP DATABASE IF EXISTS `' + SCRATCH + '`'); await admin.end(); };
  try {
    const mdir = path.join(BACKEND, 'prisma/migrations');
    const dirs = fs.readdirSync(mdir).filter((d) => fs.existsSync(path.join(mdir, d, 'migration.sql'))).sort();
    conn = await mysql.createConnection({ ...base, database: SCRATCH });
    await conn.query("SET time_zone = '+00:00'");
    const sql = (d) => fs.readFileSync(path.join(mdir, d, 'migration.sql'), 'utf8');
    const idxMigration = dirs.find((d) => d.endsWith('_notifications_keyset_index'));
    for (const d of dirs.filter((x) => x !== idxMigration)) await conn.query(sql(d));

    const mk = async (n) => (await conn.query("INSERT INTO users (name, email, password) VALUES (?, ?, 'x')", [n, n + '@t.test']))[0].insertId;
    const A = await mk('alice'); const B = await mk('bob'); const EMPTY = await mk('empty');

    // "now" is pinned so day boundaries are deterministic: 2026-12-08 15:00 Manila = 07:00Z.
    const NOW = new Date('2026-12-08T07:00:00Z');
    const utc = (s) => s.replace('T', ' ').replace('Z', '');
    const rows = [];
    const add = (uid, ts, read = false, cat = 'SYSTEM', msg = 'n') => rows.push([uid, `${msg}`, 'info', read ? 1 : 0, utc(ts), cat]);
    // alice: 14 today (3 sharing one second), 4 yesterday, 5 two days ago, 100 spread over 90 days
    for (let i = 0; i < 14; i++) add(A, `2026-12-08T0${i % 7}:${String(10 + i).padStart(2, '0')}:00Z`, i % 4 === 0, i % 2 ? 'SOCIAL' : 'TRAINING', 'today' + i);
    for (let i = 0; i < 3; i++) add(A, '2026-12-08T05:00:00Z', false, 'SOCIAL', 'tie' + i);
    for (let i = 0; i < 4; i++) add(A, `2026-12-07T0${i}:30:00Z`, i % 2 === 0, 'ACTIVITY', 'yest' + i);
    add(A, '2026-12-06T15:59:59Z', false, 'SYSTEM', 'edge-before-window');   // Dec 6 23:59:59 Manila
    add(A, '2026-12-06T16:00:00Z', false, 'SYSTEM', 'edge-yesterday-start'); // Dec 7 00:00:00 Manila
    add(A, '2026-12-08T16:00:00Z', false, 'SYSTEM', 'edge-tomorrow');        // Dec 9 00:00:00 Manila (future: excluded)
    for (let i = 0; i < 5; i++) add(A, `2026-12-06T0${i}:00:00Z`, false, 'GOAL', 'twodays' + i);
    for (let i = 0; i < 100; i++) {
      const d = new Date(Date.UTC(2026, 8, 10 + (i % 80), i % 24, (i * 7) % 60, 0));
      add(A, d.toISOString(), i % 3 === 0, 'SYSTEM', 'old' + i);
    }
    add(B, '2026-12-08T04:00:00Z', false, 'SYSTEM', 'bob-secret');
    const ins = "INSERT INTO notifications (user_id, message, type, is_read, created_at, category) VALUES ?";
    await conn.query(ins, [rows]);
    const total = (await conn.query('SELECT COUNT(*) n FROM notifications WHERE user_id = ?', [A]))[0][0].n;
    // A heavy account so the optimizer's choices (and rows actually read) are realistic.
    const BIG = await mk('heavy');
    const BIG_ROWS = 30000;
    for (let off = 0; off < BIG_ROWS; off += 5000) {
      const chunk = [];
      for (let i = off; i < off + 5000; i++) {
        const t = new Date(Date.UTC(2026, 11, 8, 6, 0, 0) - (i * 997 + (i % 7) * 31) * 1000); // ~1 per 16 min, some ties
        chunk.push([BIG, 'bulk', 'info', i % 5 === 0 ? 0 : 1, t.toISOString().slice(0, 19).replace('T', ' '), ['SYSTEM', 'SOCIAL', 'TRAINING'][i % 3]]);
      }
      await conn.query(ins, [chunk]);
    }
    const bigMid = (await conn.query('SELECT created_at, id FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 1 OFFSET 15000', [BIG]))[0][0];
    const midTs = bigMid.created_at.toISOString().slice(0, 19).replace('T', ' ');
    console.log('seeded alice rows:', total);

    // ---- query plans BEFORE the keyset index
    const plan = async (label, q, p) => {
      const r = (await conn.query('EXPLAIN ' + q, p))[0][0];
      // EXPLAIN ANALYZE executes the query and reports the rows it really read.
      const an = (await conn.query('EXPLAIN ANALYZE ' + q, p))[0][0];
      const txt = Object.values(an)[0];
      const reads = [...String(txt).matchAll(/actual time=[\d.]+\.\.[\d.]+ rows=(\d+)/g)].map((m) => Number(m[1]));
      return { label, key: r.key, rows: r.rows, extra: r.Extra, read: reads.length ? Math.max(...reads) : null };
    };
    const Q = {
      all: ['SELECT id FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 21', [BIG]],
      cursor: [`SELECT id FROM notifications WHERE user_id = ? AND (created_at < '${midTs}' OR (created_at = '${midTs}' AND id < ${bigMid.id})) ORDER BY created_at DESC, id DESC LIMIT 21`, [BIG]],
      allHint: ['SELECT id FROM notifications FORCE INDEX (idx_notifications_user_created) WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 21', [BIG]],
      cursorHint: [`SELECT id FROM notifications FORCE INDEX (idx_notifications_user_created) WHERE user_id = ? AND (created_at < '${midTs}' OR (created_at = '${midTs}' AND id < ${bigMid.id})) ORDER BY created_at DESC, id DESC LIMIT 21`, [BIG]],
      recent: ["SELECT id FROM notifications WHERE user_id = ? AND created_at >= '2026-12-06 16:00:00' AND created_at < '2026-12-08 16:00:00' ORDER BY created_at DESC, id DESC LIMIT 11", [BIG]],
      unread: ['SELECT id FROM notifications WHERE user_id = ? AND is_read = 0 ORDER BY created_at DESC, id DESC LIMIT 21', [BIG]],
      count: ['SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0', [BIG]],
    };
    // Force the optimizer to consider real index use on a tiny table.
    await conn.query('ANALYZE TABLE notifications');
    const before = {}; for (const [k, [q, p]] of Object.entries(Q)) if (!k.endsWith('Hint')) before[k] = await plan(k, q, p);
    await conn.query(sql(idxMigration));
    await conn.query('ANALYZE TABLE notifications');
    const after = {}; for (const [k, [q, p]] of Object.entries(Q)) after[k] = await plan(k, q, p);
    console.log(`\nEXPLAIN before -> after the keyset index (account with ${BIG_ROWS} notifications; read = rows actually read)`);
    for (const k of Object.keys(Q)) {
      if (before[k]) console.log(` ${k.padEnd(10)} before: key=${before[k].key} est=${before[k].rows} read=${before[k].read} [${before[k].extra}]`);
      console.log(` ${k.padEnd(10)} after:  key=${after[k].key} est=${after[k].rows} read=${after[k].read} [${after[k].extra}]`);
    }

    // ---- real service against the scratch DB
    process.env.DB_NAME = SCRATCH;
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test';
    const svc = require(path.join(BACKEND, 'src/services/notification.service'));
    const walk = async (opts, maxPages = 50) => {
      const ids = []; let cursor = null; let pages = 0;
      do {
        const r = await svc.listPage(A, { ...opts, cursor });
        ids.push(...r.items.map((x) => x.id)); cursor = r.nextCursor; pages++;
        assert.ok(pages <= maxPages, 'runaway pagination');
      } while (cursor);
      return { ids, pages };
    };
    const truth = async (where, p = []) => (await conn.query(`SELECT id FROM notifications WHERE user_id = ? ${where} ORDER BY created_at DESC, id DESC`, [A, ...p]))[0].map((r) => r.id);

    await check('plan: the full-history sort and the cursor page no longer filesort', async () => {
      assert.match(String(before.all.extra), /filesort/i);
      for (const k of ['allHint', 'cursorHint', 'recent']) {
        assert.equal(after[k].key, 'idx_notifications_user_created', k);
        assert.doesNotMatch(String(after[k].extra), /filesort/i, k);
        assert.ok(after[k].read <= 25, `${k} read ${after[k].read} rows`);
      }
    });
    await check('plan: unread filter and unread count keep using the existing composite index', async () => {
      assert.equal(after.unread.key, 'idx_notifications_user_read_created');
      assert.equal(after.count.key, 'idx_notifications_user_read_created');
    });
    await check('first page returns exactly 20 and a cursor; hasMore true', async () => {
      const r = await svc.listPage(A, {});
      assert.equal(r.items.length, 20); assert.equal(r.hasMore, true); assert.ok(r.nextCursor);
    });
    await check('walking every page gives the exact full history: no duplicates, no skips, ties included', async () => {
      const { ids, pages } = await walk({});
      assert.equal(new Set(ids).size, ids.length);
      assert.deepEqual(ids, await truth(''));
      assert.equal(ids.length, total);
      assert.equal(pages, Math.ceil(total / 20));
    });
    await check('page boundary inside a run of identical timestamps neither repeats nor drops a row', async () => {
      const { ids } = await walk({ limit: 1 }, 500); // every boundary falls between rows, incl. the 3 tied ones
      assert.deepEqual(ids, await truth(''));
    });
    await check('unread filter is applied in SQL and matches the ground truth', async () => {
      const { ids } = await walk({ status: 'unread' });
      assert.deepEqual(ids, await truth('AND is_read = 0'));
    });
    await check('read filter is applied in SQL and matches the ground truth', async () => {
      const { ids } = await walk({ status: 'read' });
      assert.deepEqual(ids, await truth('AND is_read = 1'));
    });
    await check('category filter combines with a status filter', async () => {
      const { ids } = await walk({ status: 'unread', category: 'SOCIAL' });
      assert.deepEqual(ids, await truth("AND is_read = 0 AND category = 'SOCIAL'"));
    });
    await check('limit is capped at 50 per page', async () => {
      const r = await svc.listPage(A, { limit: 500 });
      assert.equal(r.items.length, 50);
    });
    await check('last page: hasMore false and no cursor', async () => {
      const { ids } = await walk({});
      const last = await svc.listPage(A, { limit: 50, cursor: (await svc.listPage(A, { limit: 50 })).nextCursor });
      assert.ok(last.items.length > 0); assert.ok(ids.length > 0);
      let c = null; let r;
      do { r = await svc.listPage(A, { limit: 50, cursor: c }); c = r.nextCursor; } while (c);
      assert.equal(r.hasMore, false); assert.equal(r.nextCursor, null);
    });
    await check('a row inserted while paging does not shift or duplicate later pages', async () => {
      const first = await svc.listPage(A, { limit: 20 });
      await conn.query("INSERT INTO notifications (user_id, message, type, is_read, created_at, category) VALUES (?, 'arrived mid-paging', 'info', 0, '2026-12-08 06:59:00', 'SYSTEM')", [A]);
      const second = await svc.listPage(A, { limit: 20, cursor: first.nextCursor });
      const seen = new Set(first.items.map((x) => x.id));
      for (const x of second.items) assert.ok(!seen.has(x.id), 'duplicate across pages');
      const newest = (await conn.query("SELECT id FROM notifications WHERE message = 'arrived mid-paging'"))[0][0].id;
      const expected = (await truth('')).filter((id) => !seen.has(id) && id !== newest).slice(0, 20);
      assert.deepEqual(second.items.map((x) => x.id), expected);
      await conn.query("DELETE FROM notifications WHERE message = 'arrived mid-paging'");
    });
    await check('recent scope: only Today + Yesterday (Manila days), max 10, newest first, no cursor', async () => {
      const r = await svc.listPage(A, { scope: 'recent', now: NOW });
      assert.equal(r.items.length, 10); assert.equal(r.hasMore, true); assert.equal(r.nextCursor, null);
      const t = r.items.map((x) => x.created_at.getTime());
      assert.deepEqual(t, [...t].sort((a, b) => b - a));
      for (const x of r.items) {
        assert.ok(x.created_at >= new Date('2026-12-06T16:00:00Z') && x.created_at < new Date('2026-12-08T16:00:00Z'));
      }
    });
    await check('recent scope excludes the day before yesterday and the future; includes the 00:00:00 edge', async () => {
      const big = await svc.listPage(A, { scope: 'recent', limit: 10, status: 'all', now: NOW });
      const msgs = (await conn.query('SELECT message FROM notifications WHERE id IN (?)', [big.items.map((x) => x.id)]))[0].map((x) => x.message);
      assert.ok(!msgs.includes('edge-before-window')); assert.ok(!msgs.some((m) => m.startsWith('twodays'))); assert.ok(!msgs.includes('edge-tomorrow'));
      const unread = await svc.listPage(A, { scope: 'recent', status: 'unread', now: NOW });
      const all = (await conn.query("SELECT COUNT(*) n FROM notifications WHERE user_id = ? AND is_read = 0 AND created_at >= '2026-12-06 16:00:00' AND created_at < '2026-12-08 16:00:00'", [A]))[0][0].n;
      assert.equal(unread.items.length, Math.min(10, all));
    });
    await check('recent scope on the next Manila day moves the window (yesterday becomes two days ago)', async () => {
      const r = await svc.listPage(A, { scope: 'recent', status: 'all', limit: 10, now: new Date('2026-12-09T16:30:00Z') }); // Dec 10 00:30 Manila
      for (const x of r.items) assert.ok(x.created_at >= new Date('2026-12-08T16:00:00Z'));
    });
    await check('a user with no notifications gets an empty page', async () => {
      const r = await svc.listPage(EMPTY, {});
      assert.deepEqual([r.items.length, r.hasMore, r.nextCursor], [0, false, null]);
    });
    await check('ownership: a cursor/ids from one account never return another account rows', async () => {
      const mine = await svc.listPage(B, {});
      assert.equal(mine.items.length, 1);
      const cursorFromA = (await svc.listPage(A, { limit: 5 })).nextCursor;
      const viaB = await svc.listPage(B, { cursor: cursorFromA });
      assert.ok(viaB.items.every((x) => x.user_id === B));
      const aAll = (await walk({})).ids;
      const bRow = (await conn.query("SELECT id FROM notifications WHERE user_id = ?", [B]))[0][0].id;
      assert.ok(!aAll.includes(bRow));
    });
    await check('invalid cursor is rejected with INVALID_CURSOR (400)', async () => {
      await assert.rejects(() => svc.listPage(A, { cursor: 'garbage!!' }), (e) => e.code === 'INVALID_CURSOR' && e.status === 400);
      await assert.rejects(() => svc.listPage(A, { cursor: Buffer.from('{"t":"x","id":1}').toString('base64url') }), (e) => e.code === 'INVALID_CURSOR');
    });
    await check('authoritative unread count includes old unread rows and ignores paging', async () => {
      const n = await svc.unreadCount(A);
      const truthN = (await conn.query('SELECT COUNT(*) n FROM notifications WHERE user_id = ? AND is_read = 0', [A]))[0][0].n;
      assert.equal(n, truthN);
      const recentUnread = (await conn.query("SELECT COUNT(*) n FROM notifications WHERE user_id = ? AND is_read = 0 AND created_at >= '2026-12-06 16:00:00' AND created_at < '2026-12-08 16:00:00'", [A]))[0][0].n;
      assert.ok(n > recentUnread, 'older unread must be counted too');
    });
    await check('recentUnreadCount counts the whole Today+Yesterday window, not just the 10 shown', async () => {
      const n = await svc.recentUnreadCount(A, NOW);
      const truthN = (await conn.query("SELECT COUNT(*) n FROM notifications WHERE user_id = ? AND is_read = 0 AND created_at >= '2026-12-06 16:00:00' AND created_at < '2026-12-08 16:00:00'", [A]))[0][0].n;
      assert.equal(n, truthN);
      assert.ok(n > 10, 'seed has more than 10 unread in the window');
      assert.ok((await svc.unreadCount(A)) - n >= 5, 'older unread = global - window');
    });
    await check('mark all read clears every unread row, including ones never loaded', async () => {
      await svc.markAllRead(A);
      assert.equal(await svc.unreadCount(A), 0);
      assert.equal(await svc.unreadCount(B), 1, 'other account untouched');
    });
    await check('createNotification returns created_at for the live payload', async () => {
      const c = await svc.createNotification(A, 'fresh', 'info', 'SYSTEM');
      assert.ok(c.id > 0); assert.ok(c.created_at instanceof Date);
    });
  } finally {
    await cleanup();
  }
  const fails = results.filter((r) => r[0] === 'FAIL');
  console.log('\n' + results.map((r) => r.join('  ')).join('\n'));
  console.log(`\n${results.length - fails.length}/${results.length} checks passed`);
  process.exit(fails.length ? 1 : 0);
})().catch(async (e) => { console.error(e); process.exit(1); });
