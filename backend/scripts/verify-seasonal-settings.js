#!/usr/bin/env node
// scripts/verify-seasonal-settings.js — end-to-end check of the seasonal appearance preferences.
//
//   npm run verify:seasonal
//
// Creates a THROWAWAY database, applies every Prisma migration (the legacy rows are inserted BEFORE the
// seasonal migration, so it also proves the migration applies on top of existing data), runs the real
// settings service + validation against it, then drops it. The configured live database is never read
// or written. Needs CREATE DATABASE permission.
const path = require('path');
const fs = require('fs');
const assert = require('assert/strict');
const BACKEND = path.join(__dirname, '..');
require(path.join(BACKEND, 'src/config/loadEnv'));
const mysql = require(path.join(BACKEND, 'node_modules/mysql2/promise'));

const SCRATCH = 'vitalis_seasonal_' + Date.now();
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
  const cleanup = async () => { await admin.query('DROP DATABASE IF EXISTS `' + SCRATCH + '`'); await admin.end(); };
  try {
    const mdir = path.join(BACKEND, 'prisma/migrations');
    const dirs = fs.readdirSync(mdir).filter((d) => fs.existsSync(path.join(mdir, d, 'migration.sql'))).sort();
    const conn = await mysql.createConnection({ ...base, database: SCRATCH });
    const seasonal = dirs.find((d) => d.endsWith('_seasonal_appearance'));
    const sql = (d) => fs.readFileSync(path.join(mdir, d, 'migration.sql'), 'utf8');
    for (const d of dirs.filter((x) => x < seasonal)) await conn.query(sql(d));
    const mk = async (n) => (await conn.query("INSERT INTO users (name, email, password) VALUES (?, ?, 'x')", [n, n + '@t.test']))[0].insertId;
    const legacy = await mk('legacy');
    await conn.query("INSERT INTO user_settings (user_id, units, step_goal, theme) VALUES (?, 'imperial', 5000, 'dark')", [legacy]);
    for (const d of dirs.filter((x) => x >= seasonal)) await conn.query(sql(d));
    console.log('scratch db ready with migrations:', dirs.join(', '));

    process.env.DB_NAME = SCRATCH;
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test';
    const svc = require(path.join(BACKEND, 'src/services/settings.service'));
    const schema = require(path.join(BACKEND, 'src/validations/settings.schema'));
    const A = await mk('alice'); const B = await mk('bob'); const ADM = await mk('admin');
    const get = async (id) => (await svc.getSettings(id))[0];

    await check('existing row survives the migration and gets off / no pick / animations-on', async () => {
      const s = await get(legacy);
      assert.equal(s.units, 'imperial'); assert.equal(s.step_goal, 5000); assert.equal(s.theme, 'dark');
      assert.equal(s.seasonal_appearance_mode, 'off'); assert.equal(s.seasonal_appearance_id, null);
      assert.equal(s.seasonal_animations_enabled, true);
    });
    await check('account with no row -> service DEFAULTS (off)', async () => {
      assert.deepEqual(await svc.getSettings(A), []);
      assert.equal(svc.DEFAULTS.seasonal_appearance_mode, 'off');
    });
    await check('partial update keeps other settings (theme untouched by a seasonal change)', async () => {
      await svc.upsertSettings(legacy, { seasonal_appearance_mode: 'dynamic' });
      const s = await get(legacy);
      assert.equal(s.seasonal_appearance_mode, 'dynamic'); assert.equal(s.theme, 'dark'); assert.equal(s.units, 'imperial');
    });
    await check('manual without a stored pick is rejected (SEASONAL_SELECTION_REQUIRED, 400)', async () => {
      await assert.rejects(svc.upsertSettings(A, { seasonal_appearance_mode: 'manual' }),
        (e) => e.code === 'SEASONAL_SELECTION_REQUIRED' && (e.statusCode === 400 || e.status === 400));
    });
    await check('manual + id persists; Off/Dynamic keep the last pick so Manual can restore it', async () => {
      await svc.upsertSettings(A, { seasonal_appearance_mode: 'manual', seasonal_appearance_id: 'christmas' });
      assert.equal((await get(A)).seasonal_appearance_id, 'christmas');
      await svc.upsertSettings(A, { seasonal_appearance_mode: 'dynamic' });
      await svc.upsertSettings(A, { seasonal_appearance_mode: 'off' });
      assert.equal((await get(A)).seasonal_appearance_id, 'christmas');
      await svc.upsertSettings(A, { seasonal_appearance_mode: 'manual' });
      const s = await get(A);
      assert.equal(s.seasonal_appearance_mode, 'manual'); assert.equal(s.seasonal_appearance_id, 'christmas');
    });
    await check('animation toggle persists as a real boolean', async () => {
      await svc.upsertSettings(A, { seasonal_animations_enabled: false });
      assert.strictEqual((await get(A)).seasonal_animations_enabled, false);
      await svc.upsertSettings(A, { seasonal_animations_enabled: true });
      assert.strictEqual((await get(A)).seasonal_animations_enabled, true);
    });
    await check('accounts are independent (member vs admin vs another member)', async () => {
      await svc.upsertSettings(B, { seasonal_appearance_mode: 'manual', seasonal_appearance_id: 'halloween' });
      await svc.upsertSettings(ADM, { seasonal_appearance_mode: 'dynamic' });
      assert.equal((await get(A)).seasonal_appearance_id, 'christmas');
      assert.equal((await get(B)).seasonal_appearance_id, 'halloween');
      assert.equal((await get(ADM)).seasonal_appearance_mode, 'dynamic');
    });
    await check('database CHECK constraints reject bad values even if the app is bypassed', async () => {
      await assert.rejects(conn.query("UPDATE user_settings SET seasonal_appearance_mode = 'party' WHERE user_id = ?", [A]));
      await assert.rejects(conn.query("UPDATE user_settings SET seasonal_appearance_id = 'easter' WHERE user_id = ?", [A]));
      await assert.rejects(conn.query("UPDATE user_settings SET seasonal_appearance_mode = 'manual', seasonal_appearance_id = NULL WHERE user_id = ?", [A]));
    });
    await check('validation: modes / ids / types', async () => {
      const ok = (o) => schema.putSettingsSchema.safeParse(o).success;
      assert.ok(ok({ seasonal_appearance_mode: 'dynamic' }));
      for (const id of svc.SEASONAL_IDS) assert.ok(ok({ seasonal_appearance_id: id }));
      assert.ok(!ok({ seasonal_appearance_mode: 'party' }));
      assert.ok(!ok({ seasonal_appearance_id: 'easter' }));
      assert.ok(!ok({ seasonal_appearance_id: null }));
      assert.ok(!ok({ seasonal_animations_enabled: 'yes' }));
      assert.ok(!ok({}));
      assert.ok(ok({ theme: 'dark' }));
    });
    await conn.end();
  } finally { await cleanup(); }
  results.forEach(([s, n]) => console.log(s + '  ' + n));
  const failed = results.filter(([s]) => s === 'FAIL').length;
  console.log(failed ? '\n' + failed + ' FAILED' : '\nall ' + results.length + ' checks passed; scratch db dropped');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
