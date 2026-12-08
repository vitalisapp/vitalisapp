const UserSettingRepo = require('../repositories/UserSettingRepo');
const { AppError } = require('../utils/errors');

/** @type {[string, ...string[]]} */
const ALLOWED_UNITS = ['metric', 'imperial'];
/** @type {[string, ...string[]]} */
const ALLOWED_THEMES = ['light', 'dark', 'system'];
// Seasonal appearance is decorative only. The ids mirror frontend/src/lib/seasonal/registry.js
// (a unit test keeps the two lists identical) and the CHECK constraints in the migration.
/** @type {[string, ...string[]]} */
const SEASONAL_MODES = ['dynamic', 'manual', 'off'];
/** @type {[string, ...string[]]} */
const SEASONAL_IDS = ['christmas', 'new_year', 'valentines', 'summer', 'independence_day', 'halloween'];

const DEFAULTS = {
  units: 'metric',
  step_goal: 8000,
  theme: 'system',
  seasonal_appearance_mode: 'off', // opt-in: nobody gets decorations they did not choose
  seasonal_appearance_id: null,
  seasonal_animations_enabled: true,
};

async function getSettings(userId) {
  const row = await UserSettingRepo.findByUserId(userId);
  return row ? [row] : [];
}

// Upsert: merge partial updates over the stored row (or DEFAULTS when absent).
async function upsertSettings(userId, patch) {
  const cur = (await UserSettingRepo.findByUserId(userId)) || DEFAULTS;
  const pick = (k) => (patch[k] === undefined ? cur[k] : patch[k]);

  const next = {
    units: pick('units'),
    step_goal: Number(pick('step_goal')),
    theme: pick('theme'),
    seasonal_appearance_mode: pick('seasonal_appearance_mode'),
    seasonal_appearance_id: pick('seasonal_appearance_id'),
    seasonal_animations_enabled: Boolean(pick('seasonal_animations_enabled')),
  };

  // Manual needs a chosen experience (the stored one counts, so "Manual" restores the last pick).
  if (next.seasonal_appearance_mode === 'manual' && !next.seasonal_appearance_id) {
    throw new AppError('Choose a seasonal appearance first.', 400, 'SEASONAL_SELECTION_REQUIRED');
  }

  await UserSettingRepo.upsert(userId, next);
  return next;
}

module.exports = {
  ALLOWED_UNITS, ALLOWED_THEMES, SEASONAL_MODES, SEASONAL_IDS, DEFAULTS, getSettings, upsertSettings,
};
