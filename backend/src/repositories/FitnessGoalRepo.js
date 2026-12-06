// fitness_goals — a user's goals plus the calorie/macro plan generated for them.
// Rows come back mysql2-shaped (see _helpers.compat): decimals as strings,
// dob / target_date as local-midnight Dates.
const { client, compat, toDateOnly } = require('./_helpers');

const DATE_COLUMNS = ['dob', 'target_date'];
const shape = (row) => compat(row, DATE_COLUMNS);

/** The user's current active goal (newest), or null. */
async function findActive(userId, tx) {
  return shape(await client(tx).fitness_goals.findFirst({
    where: { user_id: userId, status: 'active' },
    orderBy: { id: 'desc' },
  }));
}

async function findById(id, tx) {
  return shape(await client(tx).fitness_goals.findUnique({ where: { id } }));
}

/** Archive every active goal of the user (a new goal replaces them). */
async function archiveActive(userId, tx) {
  await client(tx).fitness_goals.updateMany({ where: { user_id: userId, status: 'active' }, data: { status: 'archived' } });
}

/**
 * Insert a new ACTIVE goal with its generated plan. Returns the stored row.
 * @param {{userId:number, dob?:string|null, sex?:string|null, heightCm:number, weightKg:number, bmi:number,
 *   goalType:string, targetWeightKg?:number|null, pace?:string|null, focus?:string|null, activityLevel?:string|null,
 *   exerciseFreq?:string|null, sleepHours?:number|null, dailyKcal:number, proteinG:number, carbsG:number, fatG:number,
 *   secondaryGoals?:string|null, targetDate?:string|null, experienceLevel?:string|null}} g
 */
async function createActive(g, tx) {
  return shape(await client(tx).fitness_goals.create({
    data: {
      user_id: g.userId,
      dob: g.dob ? toDateOnly(g.dob) : null,
      sex: g.sex ?? null,
      height_cm: g.heightCm,
      weight_kg: g.weightKg,
      bmi: g.bmi,
      goal_type: g.goalType,
      target_weight_kg: g.targetWeightKg ?? null,
      pace: g.pace ?? null,
      focus: g.focus ?? null,
      activity_level: g.activityLevel ?? null,
      exercise_freq: g.exerciseFreq ?? null,
      sleep_hours: g.sleepHours ?? null,
      daily_kcal: g.dailyKcal,
      protein_g: g.proteinG,
      carbs_g: g.carbsG,
      fat_g: g.fatG,
      secondary_goals: g.secondaryGoals ?? null,
      target_date: g.targetDate ? toDateOnly(g.targetDate) : null,
      experience_level: g.experienceLevel ?? null,
      status: 'active',
    },
  }));
}

async function updateExperience(id, level, tx) {
  await client(tx).fitness_goals.update({ where: { id }, data: { experience_level: level } });
}

/** Change dob / sex and refresh the plan numbers. Returns the stored row. */
async function updateIdentity(id, { dob, sex, plan }, tx) {
  return shape(await client(tx).fitness_goals.update({
    where: { id },
    data: {
      dob: dob ? toDateOnly(dob) : null,
      sex,
      daily_kcal: plan.dailyKcal, protein_g: plan.proteinG, carbs_g: plan.carbsG, fat_g: plan.fatG,
    },
  }));
}

/** Weight (kg) the plan was last calibrated to, or null. */
async function findCalibratedWeight(id, tx) {
  const row = await client(tx).fitness_goals.findUnique({ where: { id }, select: { calibrated_weight_kg: true } });
  return row?.calibrated_weight_kg ?? null;
}

/** Store a recalibrated plan and remember the weight it was based on. Returns the stored row. */
async function applyRecalibration(id, plan, weightKg, tx) {
  return shape(await client(tx).fitness_goals.update({
    where: { id },
    data: {
      daily_kcal: plan.dailyKcal, protein_g: plan.proteinG, carbs_g: plan.carbsG, fat_g: plan.fatG,
      calibrated_weight_kg: weightKg, calibrated_at: new Date(),
    },
  }));
}

/** Active goal's calorie + macro targets (strings/ints), or null. */
async function findActiveTargets(userId, tx) {
  return compat(await client(tx).fitness_goals.findFirst({
    where: { user_id: userId, status: 'active' }, orderBy: { id: 'desc' },
    select: { daily_kcal: true, protein_g: true, carbs_g: true, fat_g: true },
  }));
}

/** Active goal's type (e.g. 'LOSE_WEIGHT'), or null. */
async function findActiveGoalType(userId, tx) {
  const row = await client(tx).fitness_goals.findFirst({
    where: { user_id: userId, status: 'active' }, orderBy: { id: 'desc' }, select: { goal_type: true },
  });
  return row ? row.goal_type : null;
}

/** Active goal's starting weight (kg) when positive, else null. */
async function findActiveWeightKg(userId, tx) {
  const row = await client(tx).fitness_goals.findFirst({
    where: { user_id: userId, status: 'active', weight_kg: { gt: 0 } }, orderBy: { id: 'desc' }, select: { weight_kg: true },
  });
  return row ? Number(row.weight_kg) : null;
}

/** Experience level of the active goal ('ADVANCED', …) or null. */
async function findActiveExperienceLevel(userId, tx) {
  const row = await client(tx).fitness_goals.findFirst({
    where: { user_id: userId, status: 'active' }, orderBy: { id: 'desc' }, select: { experience_level: true },
  });
  return row ? row.experience_level : null;
}

module.exports = { findActiveExperienceLevel, findActiveWeightKg, findActiveTargets, findActiveGoalType, findActive, findById, archiveActive, createActive, updateExperience, updateIdentity, findCalibratedWeight, applyRecalibration };
