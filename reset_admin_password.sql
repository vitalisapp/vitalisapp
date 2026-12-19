-- reset_admin_password.sql - set admin@gmail.com back to the seeded password 12345678.
-- Non-destructive: touches ONLY the admin@gmail.com row. No other data is changed.
-- Run in the Aiven SQL console against the database your backend uses (DB_NAME).

USE `defaultdb`;  -- change if your backend's DB_NAME is different

UPDATE users
   SET password      = '$2b$10$nRmo/jnklbzPAdBuIFRqJu3b69VdhC6yyiFWq0gDc9wkg1agFnJU6',
       password_weak = NULL,
       is_verified   = 1,
       status        = 'active',
       role          = 'admin'
 WHERE email = 'admin@gmail.com';

-- Expect 1 row, status active, role admin, is_verified 1.
SELECT id, email, role, status, is_verified FROM users WHERE email = 'admin@gmail.com';
