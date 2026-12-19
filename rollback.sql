-- rollback.sql - Vitalis full database reset (Aiven MySQL 8 / XAMPP / phpMyAdmin)
--
-- !!! DESTRUCTIVE !!!  Drops EVERY table (and all rows) in `defaultdb`, including
-- `_prisma_migrations`. Users, logs, messages, uploads metadata - everything is gone.
-- Take a backup first if you need any of the current data.
--
-- Use:
--   1. Paste and run THIS file in the Aiven SQL console / phpMyAdmin SQL tab.
--   2. Paste and run database.sql right after - it recreates the schema + seed
--      data and the default admin (admin@gmail.com / 12345678).
--   3. Sign in as admin and change that password.
--
-- It drops whatever tables exist (read from information_schema), so tables added
-- by later migrations are covered too. Change the name below if your DB differs.

USE `defaultdb`;

SET FOREIGN_KEY_CHECKS = 0;
SET SESSION group_concat_max_len = 1000000;

SELECT GROUP_CONCAT(CONCAT('`', table_name, '`') SEPARATOR ',')
  INTO @vitalis_tables
  FROM information_schema.tables
 WHERE table_schema = DATABASE()
   AND table_type = 'BASE TABLE';

SET @vitalis_sql = IF(@vitalis_tables IS NULL,
                      'SELECT ''nothing to drop'' AS result',
                      CONCAT('DROP TABLE IF EXISTS ', @vitalis_tables));

PREPARE vitalis_stmt FROM @vitalis_sql;
EXECUTE vitalis_stmt;
DEALLOCATE PREPARE vitalis_stmt;

SET FOREIGN_KEY_CHECKS = 1;

-- Sanity check: should return 0 rows.
SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE();
