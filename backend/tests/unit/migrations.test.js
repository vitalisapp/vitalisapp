// tests/unit/migrations.test.js — Prisma migrations (prisma/migrations) stay valid and in sync.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '..', '..', 'prisma', 'migrations');
const names = () =>
  fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const read = (n) => fs.readFileSync(path.join(dir, n, 'migration.sql'), 'utf8');
const init = () => read('0_init');
const seeds = () => read('1_seed_reference_data');

describe('prisma migrations', () => {
  it('every migration folder holds a migration.sql and the lock file targets mysql', () => {
    for (const n of names()) assert.ok(fs.existsSync(path.join(dir, n, 'migration.sql')), `${n}/migration.sql`);
    assert.match(fs.readFileSync(path.join(dir, 'migration_lock.toml'), 'utf8'), /provider = "mysql"/);
  });

  it('baseline and seeds come first, in order', () => {
    const n = names();
    assert.equal(n[0], '0_init');
    assert.equal(n[1], '1_seed_reference_data');
  });

  it('later migrations are timestamp-named so ordering is stable', () => {
    for (const n of names().slice(2)) assert.match(n, /^\d{14}_[a-z0-9_]+$/, `${n} must be <YYYYMMDDHHMMSS>_<slug>`);
  });

  it('no legacy numbered migration system is left behind', () => {
    assert.equal(fs.existsSync(path.join(__dirname, '..', '..', 'migrations')), false);
    assert.equal(fs.existsSync(path.join(__dirname, '..', '..', 'src', 'db', 'migrate.js')), false);
  });
});

describe('0_init baseline', () => {
  const sql = () => init();

  it('creates the core tables', () => {
    for (const t of [
      'users', 'plans', 'plan_contents', 'plan_exercises', 'workout_logs', 'workout_sets', 'food_logs',
      'food_catalog', 'food_nutrition_cache', 'community_posts', 'community_likes', 'community_comments',
      'user_settings', 'ai_daily_usage', 'landing_visits', 'user_allergies', 'training_preferences',
      'progress_photos', 'body_measurements', 'admin_actions',
    ]) {
      assert.match(sql(), new RegExp('CREATE TABLE `' + t + '`'), `missing table ${t}`);
    }
  });

  it('keeps the database-level ON UPDATE CURRENT_TIMESTAMP that raw SQL relies on', () => {
    const n = (sql().match(/`updated_at` (?:DATETIME|TIMESTAMP)\(0\) (?:NOT )?NULL DEFAULT CURRENT_TIMESTAMP\(0\) ON UPDATE CURRENT_TIMESTAMP\(0\)/g) || []).length;
    assert.equal(n, 15);
    assert.doesNotMatch(sql(), /`updated_at` [A-Z]+\(0\) (?:NOT )?NULL DEFAULT CURRENT_TIMESTAMP\(0\),/);
  });

  it('keeps utf8mb4_general_ci on the five tables that use it in production', () => {
    for (const t of ['admin_actions', 'body_measurements', 'food_catalog', 'food_nutrition_cache', 'progress_photos']) {
      const m = sql().match(new RegExp('CREATE TABLE `' + t + '` \\([\\s\\S]*?\\n\\) DEFAULT CHARACTER SET utf8mb4 COLLATE (\\w+);'));
      assert.ok(m, t);
      assert.equal(m[1], 'utf8mb4_general_ci', t);
    }
  });

  it('keeps unique keys and cascading ownership', () => {
    assert.match(sql(), /UNIQUE INDEX `uniq_user_allergy`\(`user_id`, `allergy_name`\)/);
    assert.match(sql(), /UNIQUE INDEX `uniq_food_catalog_name`/);
    assert.match(sql(), /UNIQUE INDEX `uq_landing_visits_hash_date`/);
    assert.match(sql(), /UNIQUE INDEX `uniq_training_prefs_user`/);
    assert.match(sql(), /UNIQUE INDEX `uniq_food_density_name`/);
    assert.match(sql(), /ALTER TABLE `workout_sets` ADD CONSTRAINT `[^`]+` FOREIGN KEY \(`workout_log_id`\) REFERENCES `workout_logs`\(`id`\) ON DELETE CASCADE/);
    assert.match(sql(), /ALTER TABLE `admin_actions` ADD CONSTRAINT `[^`]+` FOREIGN KEY \(`target_user_id`\) REFERENCES `users`\(`id`\) ON DELETE SET NULL/);
  });

  it('users carries the governance + progression columns', () => {
    const users = sql().match(/CREATE TABLE `users` \([\s\S]*?\n\)/)[0];
    for (const c of ['token_version', 'accepted_terms_at', 'status', 'role', 'progression_level']) {
      assert.ok(users.includes('`' + c + '`'), c);
    }
  });

});

describe('1_seed_reference_data', () => {
  it('seeds only DATA (no table DDL besides temp helpers)', () => {
    assert.doesNotMatch(seeds(), /^\s*CREATE TABLE\b/m);
    assert.doesNotMatch(seeds(), /^\s*ALTER TABLE\b/m);
  });

  it('plan, catalog and admin seeds are idempotent', () => {
    assert.match(seeds(), /INSERT IGNORE INTO `plans`/);
    assert.match(seeds(), /INSERT IGNORE INTO `food_catalog`/);
    const admin = seeds().match(/INSERT INTO `users`[\s\S]*?ON DUPLICATE KEY UPDATE[\s\S]*?;\n/)[0];
    assert.match(admin, /'admin@gmail\.com'/);
    assert.match(admin, /ON DUPLICATE KEY UPDATE/);
    assert.match(admin, /\$2[aby]\$10\$/);
    assert.doesNotMatch(admin, /UPDATE `?password`?/);
  });

  it('every plan is free and the price update runs after the priced seeds', () => {
    const s = seeds();
    const priced = s.indexOf('INSERT IGNORE INTO `plans`');
    const free = s.indexOf('UPDATE `plans` SET `price` = 0.00 WHERE `price` IS NULL OR `price` <> 0');
    assert.ok(priced >= 0 && free > priced);
  });

  it('food catalog gets gram weights and nutrient details', () => {
    assert.match(seeds(), /`serving_label` = '100 g'/);
    assert.match(seeds(), /SET `serving_grams` = CASE `name`/);
    assert.match(seeds(), /UPDATE `food_catalog`\s+SET `sodium` = CASE `name`/);
  });
});
