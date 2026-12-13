-- Meal Review & Adjustment — review/confirm before saving, cooking method and
-- added fat, extra ingredients, and the original AI estimate kept separate from
-- the confirmed values.
--
-- Additive only:
--   * `meals` groups the items confirmed in one review (photo or manual).
--   * `food_logs` gains prep/oil/estimate columns + `meal_id`. Rows keep the same
--     column names, so the diary, dashboard, progress, macro coach and admin
--     queries keep working unchanged; legacy/demo rows simply have meal_id NULL.
--   * `meal_item_extras` stores the breakdown of extras that are already folded
--     into the parent item's totals.
--
-- Rollback:
--   ALTER TABLE `food_logs` DROP FOREIGN KEY `food_logs_meal_fk`;
--   ALTER TABLE `food_logs` DROP INDEX `idx_food_logs_meal`;
--   ALTER TABLE `food_logs`
--     DROP COLUMN `meal_id`, DROP COLUMN `cooking_method`, DROP COLUMN `oil_type`,
--     DROP COLUMN `oil_grams`, DROP COLUMN `oil_included`, DROP COLUMN `estimate_source`,
--     DROP COLUMN `manual_override`, DROP COLUMN `original_ai`, DROP COLUMN `reference_source`;
--   DROP TABLE `meal_item_extras`;
--   DROP TABLE `meals`;

CREATE TABLE `meals` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `logged_at` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
  `meal_type` VARCHAR(20) NULL,
  `entry_method` VARCHAR(10) NOT NULL DEFAULT 'manual',
  `image_url` VARCHAR(500) NULL,
  `ai_original` JSON NULL,
  `created_at` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
  `updated_at` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),
  PRIMARY KEY (`id`),
  INDEX `idx_meals_user_logged`(`user_id`, `logged_at`),
  CONSTRAINT `meals_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `food_logs`
  ADD COLUMN `meal_id` INT NULL,
  ADD COLUMN `cooking_method` VARCHAR(20) NULL,
  ADD COLUMN `oil_type` VARCHAR(20) NULL,
  ADD COLUMN `oil_grams` DECIMAL(7, 1) NULL,
  ADD COLUMN `oil_included` TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN `estimate_source` VARCHAR(20) NULL,
  ADD COLUMN `manual_override` TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN `original_ai` JSON NULL,
  ADD COLUMN `reference_source` VARCHAR(60) NULL,
  ADD INDEX `idx_food_logs_meal`(`meal_id`),
  ADD CONSTRAINT `food_logs_meal_fk` FOREIGN KEY (`meal_id`) REFERENCES `meals`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

CREATE TABLE `meal_item_extras` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `food_log_id` INT NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `quantity` DECIMAL(7, 2) NULL,
  `unit` VARCHAR(20) NULL,
  `grams` DECIMAL(7, 1) NULL,
  `calories` INT NOT NULL DEFAULT 0,
  `protein` DECIMAL(10, 2) NULL DEFAULT 0.00,
  `carbs` DECIMAL(10, 2) NULL DEFAULT 0.00,
  `fat` DECIMAL(10, 2) NULL DEFAULT 0.00,
  `sugar` DECIMAL(10, 2) NULL,
  `sodium` DECIMAL(10, 1) NULL,
  `source` VARCHAR(30) NULL,
  `created_at` DATETIME(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
  PRIMARY KEY (`id`),
  INDEX `idx_meal_item_extras_log`(`food_log_id`),
  CONSTRAINT `meal_item_extras_ibfk_1` FOREIGN KEY (`food_log_id`) REFERENCES `food_logs`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
