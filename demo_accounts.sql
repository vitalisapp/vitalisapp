-- Demo accounts. Run it with your target database already selected
-- (Aiven: defaultdb, local Laragon: fitnessapp_dev) - there is no USE line on purpose.
-- Run database.sql FIRST so the tables exist.
--   admin@gmail.com  / 12345678  -> role admin
--   user5@gmail.com  / 12345678  -> role member
-- Passwords are bcrypt (cost 10) hashes of "12345678".
-- Safe to re-run: existing rows are updated instead of duplicated.

INSERT INTO users
  (name, email, password, role, status, is_verified, onboarding_completed, accepted_terms_at, accepted_terms_version)
VALUES
  ('Admin',  'admin@gmail.com', '$2b$10$PznnIu7WtR0ONOGOS6Z2SOv.MCvmQUL1TKc..kWO.vt3TCNutc/Ha', 'admin',  'active', 1, 1, NOW(), '1.0'),
  ('User 5', 'user5@gmail.com', '$2b$10$1SM5cYaV637OS1Y9e0..s.oUbvELAo0qtIRJez.ft.jI1qdTo40w.', 'member', 'active', 1, 1, NOW(), '1.0')
ON DUPLICATE KEY UPDATE
  password       = VALUES(password),
  role           = VALUES(role),
  status         = 'active',
  is_verified    = 1,
  token_version  = token_version + 1;

SELECT id, name, email, role, status, is_verified
FROM users
WHERE email IN ('admin@gmail.com', 'user5@gmail.com');
