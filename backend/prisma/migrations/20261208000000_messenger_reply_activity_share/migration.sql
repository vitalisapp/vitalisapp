-- Messenger replies + activity sharing (additive only: no drops, no data rewrites).
--
-- messages
--   message_type       'text' (default, every existing row) | 'activity'
--   reply_to_id        the message being replied to; SET NULL if that message is deleted
--   activity_share_id  the authorised share an 'activity' message points at
--   client_token       idempotency key so a retried send can never create a duplicate row
-- activity_shares
--   one row per grant: kind 'link' (public, token) or 'messenger' (one recipient).
--   Revocation sets revoked_at; the token is never reused.

CREATE TABLE `activity_shares` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `activity_id` INTEGER NOT NULL,
    `user_id` INTEGER NOT NULL,
    `kind` VARCHAR(16) NOT NULL,
    `recipient_id` INTEGER NULL,
    `token` CHAR(43) NULL,
    `hide_endpoints` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `revoked_at` DATETIME(0) NULL,

    UNIQUE INDEX `uq_activity_shares_token`(`token`),
    INDEX `idx_activity_shares_activity`(`activity_id`, `kind`, `revoked_at`),
    INDEX `idx_activity_shares_recipient`(`recipient_id`),
    INDEX `idx_activity_shares_user`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `activity_shares`
    ADD CONSTRAINT `activity_shares_activity_fk` FOREIGN KEY (`activity_id`) REFERENCES `activity_logs`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
    ADD CONSTRAINT `activity_shares_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
    ADD CONSTRAINT `activity_shares_recipient_fk` FOREIGN KEY (`recipient_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

ALTER TABLE `messages`
    ADD COLUMN `message_type` VARCHAR(16) NOT NULL DEFAULT 'text',
    ADD COLUMN `reply_to_id` INTEGER NULL,
    ADD COLUMN `activity_share_id` INTEGER NULL,
    ADD COLUMN `client_token` VARCHAR(64) NULL;

CREATE INDEX `idx_messages_reply_to` ON `messages`(`reply_to_id`);
CREATE INDEX `idx_messages_activity_share` ON `messages`(`activity_share_id`);
-- NULL tokens never collide, so only sends that opt in are deduplicated.
CREATE UNIQUE INDEX `uq_messages_sender_token` ON `messages`(`sender_id`, `client_token`);

ALTER TABLE `messages`
    ADD CONSTRAINT `messages_reply_fk` FOREIGN KEY (`reply_to_id`) REFERENCES `messages`(`id`) ON DELETE SET NULL ON UPDATE NO ACTION,
    ADD CONSTRAINT `messages_activity_share_fk` FOREIGN KEY (`activity_share_id`) REFERENCES `activity_shares`(`id`) ON DELETE SET NULL ON UPDATE NO ACTION;
