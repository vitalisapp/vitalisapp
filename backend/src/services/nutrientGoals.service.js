const db = require('../config/db');

const ALLOWED = ['PROTEIN','CARBOHYDRATES','FAT','TRANS_FAT','SATURATED_FAT','POLYUNSATURATED_FAT','MONOUNSATURATED_FAT','CALORIES','STEPS','EXERCISE','WEIGHT'];
const DEFAULTS = { PROTEIN: 50, CARBOHYDRATES: 275, FAT: 78, TRANS_FAT: 2, SATURATED_FAT: 20, POLYUNSATURATED_FAT: 22, MONOUNSATURATED_FAT: 22, CALORIES: 1500, STEPS: 10000, EXERCISE: 400, WEIGHT: 70 };

async function getGoals(userId) {
  const [rows] = await db.execute('SELECT nutrient, target_value, is_active, created_at FROM user_nutrient_goals WHERE user_id=? AND is_active=1 ORDER BY nutrient', [userId]);
  return rows;
}

async function upsertGoal(userId, nutrient, target) {
  await db.execute(
    `INSERT INTO user_nutrient_goals (user_id, nutrient, target_value, is_active) VALUES (?,?,?,1)
     ON DUPLICATE KEY UPDATE target_value=VALUES(target_value), is_active=1, updated_at=NOW()`,
    [userId, nutrient, target]
  );
  const [rows] = await db.execute('SELECT nutrient, target_value, is_active FROM user_nutrient_goals WHERE user_id=? AND is_active=1 ORDER BY nutrient', [userId]);
  return rows;
}

async function deactivateGoal(userId, nutrient) {
  await db.execute('UPDATE user_nutrient_goals SET is_active=0 WHERE user_id=? AND nutrient=?', [userId, nutrient]);
  const [rows] = await db.execute('SELECT nutrient, target_value, is_active FROM user_nutrient_goals WHERE user_id=? AND is_active=1 ORDER BY nutrient', [userId]);
  return rows;
}

// ── Effective targets ─────────────────────────────────────────────────────────
// Two stores hold calorie/macro targets: fitness_goals (calculated by the plan
// engine) and user_nutrient_goals (explicit per-user overrides). The override
// WINS wherever a target is shown or used, so every screen and the AI agree.
// Only these four are plan-derived; STEPS/EXERCISE/etc. never override anything.
const PLAN_NUTRIENTS = { CALORIES: 'dailyKcal', PROTEIN: 'proteinG', CARBOHYDRATES: 'carbsG', FAT: 'fatG' };
// camelCase record field → fitness_goals column
const ROW_COLUMNS = { dailyKcal: 'daily_kcal', proteinG: 'protein_g', carbsG: 'carbs_g', fatG: 'fat_g' };

/** Active overrides as { dailyKcal?, proteinG?, carbsG?, fatG? } (positive numbers only). Never throws. */
async function getTargetOverrides(userId) {
  try {
    const [rows] = await db.execute(
      `SELECT nutrient, target_value FROM user_nutrient_goals
        WHERE user_id = ? AND is_active = 1 AND nutrient IN ('CALORIES','PROTEIN','CARBOHYDRATES','FAT')`,
      [userId]
    );
    const out = {};
    for (const r of rows) {
      const v = Number(r.target_value);
      const key = PLAN_NUTRIENTS[r.nutrient];
      if (key && Number.isFinite(v) && v > 0) out[key] = v;
    }
    return out;
  } catch {
    return {}; // missing table / old schema must never break goal reads
  }
}

/** Pure: copy of a camelCase goal record with overrides applied. */
function mergeOverrides(record, overrides) {
  if (!record) return record;
  return { ...record, ...overrides };
}

/** camelCase goal record (goals.toRecord shape) → effective targets. */
async function applyTargetOverrides(userId, record) {
  if (!record) return record;
  return mergeOverrides(record, await getTargetOverrides(userId));
}

/** snake_case fitness_goals row → effective targets (only columns the row already selects). */
async function applyTargetOverridesToRow(userId, row) {
  if (!row) return row;
  const overrides = await getTargetOverrides(userId);
  const out = { ...row };
  for (const [key, value] of Object.entries(overrides)) {
    const col = ROW_COLUMNS[key];
    if (col in out) out[col] = value;
  }
  return out;
}

/**
 * A NEW goal replaces the plan, so overrides tied to the old plan are retired.
 * Accepts a pool or a connection (so createGoal can run it in its transaction).
 */
async function clearPlanOverrides(executor, userId) {
  try {
    await executor.execute(
      `UPDATE user_nutrient_goals SET is_active = 0
        WHERE user_id = ? AND nutrient IN ('CALORIES','PROTEIN','CARBOHYDRATES','FAT')`,
      [userId]
    );
  } catch { /* table may not exist yet — nothing to clear */ }
}

module.exports = {
  ALLOWED, DEFAULTS, getGoals, upsertGoal, deactivateGoal,
  getTargetOverrides, mergeOverrides, applyTargetOverrides, applyTargetOverridesToRow, clearPlanOverrides,
};
