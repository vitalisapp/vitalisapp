-- Notifications + Web Push (additive only: no drops, no data rewrites).
--
-- 1. notifications gains the fields a push/click-through needs. All new columns
--    are nullable or defaulted, so existing rows and existing INSERTs keep working.
-- 2. push_subscriptions  — one row per browser/device (endpoint is globally unique,
--    so the same device can never be registered twice or by two accounts at once).
-- 3. push_deliveries     — per-device delivery outcome (accepted by push service is
--    NOT the same as displayed/read, so the status is named `sent`, never `shown`).
-- 4. notification_preferences — per-user channel/category switches, quiet hours, timezone.

ALTER TABLE `notifications`
    ADD COLUMN `title` VARCHAR(120) NULL,
    ADD COLUMN `url` VARCHAR(255) NULL,
    ADD COLUMN `priority` VARCHAR(10) NOT NULL DEFAULT 'normal',
    ADD COLUMN `read_at` DATETIME(0) NULL,
    ADD COLUMN `dedupe_key` VARCHAR(120) NULL,
    ADD COLUMN `related_type` VARCHAR(32) NULL,
    ADD COLUMN `related_id` INTEGER NULL;

-- NULL dedupe keys never collide, so only notifications that opt in are deduplicated.
CREATE UNIQUE INDEX `uq_notifications_dedupe` ON `notifications`(`user_id`, `dedupe_key`);
CREATE INDEX `idx_notifications_user_read_created` ON `notifications`(`user_id`, `is_read`, `created_at`);

CREATE TABLE `push_subscriptions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `endpoint_hash` CHAR(64) NOT NULL,
    `endpoint` VARCHAR(1024) NOT NULL,
    `p256dh` VARCHAR(255) NOT NULL,
    `auth` VARCHAR(255) NOT NULL,
    `user_agent` VARCHAR(255) NULL,
    `status` VARCHAR(12) NOT NULL DEFAULT 'active',
    `failure_count` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `last_seen_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `last_success_at` DATETIME(0) NULL,
    `last_failure_at` DATETIME(0) NULL,

    UNIQUE INDEX `uq_push_endpoint`(`endpoint_hash`),
    INDEX `idx_push_user_status`(`user_id`, `status`),
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_push_subscriptions_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `push_deliveries` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `notification_id` INTEGER NOT NULL,
    `subscription_id` INTEGER NOT NULL,
    `status` VARCHAR(12) NOT NULL,
    `attempts` TINYINT NOT NULL DEFAULT 1,
    `http_status` SMALLINT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_push_deliveries_notification`(`notification_id`),
    INDEX `idx_push_deliveries_created`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `notification_preferences` (
    `user_id` INTEGER NOT NULL,
    `push_enabled` BOOLEAN NOT NULL DEFAULT true,
    `push_messages` BOOLEAN NOT NULL DEFAULT true,
    `push_friends` BOOLEAN NOT NULL DEFAULT true,
    `push_reminders` BOOLEAN NOT NULL DEFAULT true,
    `push_goals` BOOLEAN NOT NULL DEFAULT true,
    `push_system` BOOLEAN NOT NULL DEFAULT true,
    `quiet_start` SMALLINT NULL,
    `quiet_end` SMALLINT NULL,
    `timezone` VARCHAR(64) NULL,
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`user_id`),
    CONSTRAINT `fk_notification_preferences_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
