-- Seasonal appearance preferences (additive only: no drops, no data rewrites).
--
-- Stored on the existing one-row-per-account `user_settings` table (next to theme/units), so it is
-- per account, works for members AND admins, and follows the user across devices.
--   seasonal_appearance_mode      'off' (default: nothing changes until a user opts in) | 'dynamic' | 'manual'
--   seasonal_appearance_id        the user's chosen experience; kept when switching to dynamic/off so
--                                 Manual can restore it. NULL until the user picks one.
--   seasonal_animations_enabled   optional decorative motion (default on)
-- The ACTIVE experience is never stored: it is derived from these preferences + the date.
-- Existing rows get the defaults ('off', NULL, on); accounts with no row use the same defaults in code.

ALTER TABLE `user_settings`
    ADD COLUMN `seasonal_appearance_mode` VARCHAR(10) NOT NULL DEFAULT 'off',
    ADD COLUMN `seasonal_appearance_id` VARCHAR(20) NULL,
    ADD COLUMN `seasonal_animations_enabled` BOOLEAN NOT NULL DEFAULT true,
    ADD CONSTRAINT `chk_user_settings_seasonal_mode`
        CHECK (`seasonal_appearance_mode` IN ('dynamic', 'manual', 'off')),
    ADD CONSTRAINT `chk_user_settings_seasonal_id`
        CHECK (`seasonal_appearance_id` IS NULL OR `seasonal_appearance_id` IN
            ('christmas', 'new_year', 'valentines', 'summer', 'independence_day', 'halloween')),
    ADD CONSTRAINT `chk_user_settings_seasonal_manual_has_id`
        CHECK (`seasonal_appearance_mode` <> 'manual' OR `seasonal_appearance_id` IS NOT NULL);
