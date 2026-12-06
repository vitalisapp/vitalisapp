const UserSettingRepo = require('../repositories/UserSettingRepo');

/** @type {[string, ...string[]]} */
const ALLOWED_UNITS = ['metric', 'imperial'];
/** @type {[string, ...string[]]} */
const ALLOWED_THEMES = ['light', 'dark', 'system'];
const DEFAULTS = { units: 'metric', step_goal: 8000, theme: 'system' };

async function getSettings(userId) {
  const row = await UserSettingRepo.findByUserId(userId);
  return row ? [row] : [];
}

// Upsert: merge partial updates over the stored row (or DEFAULTS when absent).
async function upsertSettings(userId, { units, step_goal, theme }) {
  const cur = (await UserSettingRepo.findByUserId(userId)) || DEFAULTS;

  const nextUnits = units === undefined ? cur.units : units;
  const nextGoal = step_goal === undefined ? Number(cur.step_goal) : Number(step_goal);
  const nextTheme = theme === undefined ? cur.theme : theme;

  await UserSettingRepo.upsert(userId, { units: nextUnits, step_goal: nextGoal, theme: nextTheme });
  return { units: nextUnits, step_goal: nextGoal, theme: nextTheme };
}

module.exports = { ALLOWED_UNITS, ALLOWED_THEMES, DEFAULTS, getSettings, upsertSettings };
