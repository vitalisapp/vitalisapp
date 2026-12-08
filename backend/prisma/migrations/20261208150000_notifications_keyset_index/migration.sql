-- Keyset pagination support for the notification list (additive: one index, no data touched).
--
-- The history query is   WHERE user_id = ? [AND created_at range / cursor]  ORDER BY created_at DESC, id DESC.
-- Existing indexes cannot serve that sort when no read/unread filter is applied:
--   idx_user_id                          (user_id)                      -> filesort of every row the user owns
--   idx_notifications_user_read_created  (user_id, is_read, created_at) -> only sorted within one is_read value
--   idx_user_cat_created                 (user_id, category, created_at)-> only sorted within one category
-- InnoDB appends the primary key to every secondary index, so this index is effectively
-- (user_id, created_at, id): exactly the order of the query, so the first page, the Today/Yesterday
-- window and every "load more" page read only the rows they return.
-- The unread/read filters and the unread COUNT keep using idx_notifications_user_read_created.
--
-- Impact: building a secondary index on InnoDB is online (reads and writes continue); the table is small.
-- Rollback (safe, nothing depends on it except speed):
--   DROP INDEX `idx_notifications_user_created` ON `notifications`;
-- idx_user_id is now a left-prefix of this index; it is left in place on purpose (dropping is a separate,
-- optional clean-up once this has run in production).

CREATE INDEX `idx_notifications_user_created` ON `notifications`(`user_id`, `created_at`);
