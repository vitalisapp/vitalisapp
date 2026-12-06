// user_nutrient_goals — explicit per-user targets (override the generated plan).
const { client, compat } = require('./_helpers');

const PLAN_NUTRIENTS = ['CALORIES', 'PROTEIN', 'CARBOHYDRATES', 'FAT'];

// API shape stays what mysql2 gave: is_active as 0/1, target_value as a decimal string.
const present = (r) => compat({ ...r, is_active: r.is_active ? 1 : 0 });

/** Active goals ordered by nutrient. */
async function listActive(userId, { withCreatedAt = false } = {}, tx) {
  const rows = await client(tx).user_nutrient_goals.findMany({
    where: { user_id: userId, is_active: true },
    select: { nutrient: true, target_value: true, is_active: true, ...(withCreatedAt ? { created_at: true } : {}) },
    orderBy: { nutrient: 'asc' },
  });
  return rows.map(present);
}

/** Set a target (re-activating it if it was switched off). */
async function upsert(userId, nutrient, target, tx) {
  await client(tx).user_nutrient_goals.upsert({
    where: { user_id_nutrient: { user_id: userId, nutrient } },
    create: { user_id: userId, nutrient, target_value: target, is_active: true },
    update: { target_value: target, is_active: true, updated_at: new Date() },
  });
}

async function deactivate(userId, nutrient, tx) {
  await client(tx).user_nutrient_goals.updateMany({ where: { user_id: userId, nutrient }, data: { is_active: false } });
}

/** Active targets for the four plan-derived nutrients (CALORIES, PROTEIN, CARBOHYDRATES, FAT). */
async function listActivePlanTargets(userId, tx) {
  const rows = await client(tx).user_nutrient_goals.findMany({
    where: { user_id: userId, is_active: true, nutrient: { in: PLAN_NUTRIENTS } },
    select: { nutrient: true, target_value: true },
  });
  return rows.map((r) => compat(r));
}

/** A new goal replaces the plan, so overrides tied to the old plan are switched off. */
async function deactivatePlanOverrides(userId, tx) {
  await client(tx).user_nutrient_goals.updateMany({
    where: { user_id: userId, nutrient: { in: PLAN_NUTRIENTS } },
    data: { is_active: false },
  });
}

module.exports = { listActive, upsert, deactivate, listActivePlanTargets, deactivatePlanOverrides };
