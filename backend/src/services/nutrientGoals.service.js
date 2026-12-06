const UserNutrientGoalRepo = require('../repositories/UserNutrientGoalRepo');

const ALLOWED = ['PROTEIN','CARBOHYDRATES','FAT','TRANS_FAT','SATURATED_FAT','POLYUNSATURATED_FAT','MONOUNSATURATED_FAT','CALORIES','STEPS','EXERCISE','WEIGHT'];
const DEFAULTS = { PROTEIN: 50, CARBOHYDRATES: 275, FAT: 78, TRANS_FAT: 2, SATURATED_FAT: 20, POLYUNSATURATED_FAT: 22, MONOUNSATURATED_FAT: 22, CALORIES: 1500, STEPS: 10000, EXERCISE: 400, WEIGHT: 70 };

async function getGoals(userId) {
  return UserNutrientGoalRepo.listActive(userId, { withCreatedAt: true });
}

async function upsertGoal(userId, nutrient, target) {
  await UserNutrientGoalRepo.upsert(userId, nutrient, target);
  return UserNutrientGoalRepo.listActive(userId);
}

async function deactivateGoal(userId, nutrient) {
  await UserNutrientGoalRepo.deactivate(userId, nutrient);
  return UserNutrientGoalRepo.listActive(userId);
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
    const rows = await UserNutrientGoalRepo.listActivePlanTargets(userId);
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
 * Pass the transaction client (createGoal runs it inside its transaction) or
 * nothing to run on its own.
 */
async function clearPlanOverrides(tx, userId) {
  try {
    await UserNutrientGoalRepo.deactivatePlanOverrides(userId, tx);
  } catch { /* nothing to clear / table missing */ }
}

module.exports = {
  ALLOWED, DEFAULTS, getGoals, upsertGoal, deactivateGoal,
  getTargetOverrides, mergeOverrides, applyTargetOverrides, applyTargetOverridesToRow, clearPlanOverrides,
};
