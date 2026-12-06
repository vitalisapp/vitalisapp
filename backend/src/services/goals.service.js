const { withTransaction } = require("../repositories/_helpers");
const FitnessGoalRepo = require("../repositories/FitnessGoalRepo");
const UserRepo = require("../repositories/UserRepo");
const UserProfileRepo = require("../repositories/UserProfileRepo");
const BmiRecordRepo = require("../repositories/BmiRecordRepo");
const { generatePlan } = require("../utils/planEngine");
const { AppError } = require("../utils/errors");
const { checkDob } = require("../utils/age");
const { parseSleepHours } = require("../utils/health");
const { clearPlanOverrides } = require("./nutrientGoals.service");

const GOAL_TYPES = ['LOSE_WEIGHT', 'MAINTAIN_WEIGHT', 'GAIN_WEIGHT', 'BUILD_MUSCLE', 'PERFORMANCE'];
const SEXES = ['male', 'female', 'other'];
const PACES = ['GRADUAL', 'MODERATE', 'FASTER', 'SLOW', 'AGGRESSIVE'];
const ACTIVITY_LEVELS = [
  'SEDENTARY',
  'LIGHTLY_ACTIVE',
  'MODERATELY_ACTIVE',
  'VERY_ACTIVE',
  'HIGHLY_ACTIVE',
];
const LEVELS = ['LOW', 'MODERATE', 'HIGH', 'GOOD'];

// Older rows (and the demo seed) stored short names like 'MODERATE'. Map them
// to the current keys so a goal change never fails on a value the user can't see.
const ACTIVITY_ALIASES = {
  LIGHT: 'LIGHTLY_ACTIVE',
  MODERATE: 'MODERATELY_ACTIVE',
  ACTIVE: 'VERY_ACTIVE',
  VERY: 'VERY_ACTIVE',
  HIGH: 'HIGHLY_ACTIVE',
  EXTRA_ACTIVE: 'HIGHLY_ACTIVE',
  EXTREMELY_ACTIVE: 'HIGHLY_ACTIVE',
};

/** 'Moderately Active' / 'moderate' → 'MODERATELY_ACTIVE'; anything else passes through. */
function normalizeActivity(v) {
  if (v === undefined || v === null || v === '') return v;
  const key = String(v).trim().toUpperCase().replace(/[\s-]+/g, '_');
  return ACTIVITY_ALIASES[key] || key;
}

function enumField(v, list) {
  if (v === undefined || v === null || v === '') return { value: null };
  const norm = String(v).trim().toUpperCase();
  if (!list.includes(norm)) return { error: `must be one of: ${list.join(', ')}` };
  return { value: norm };
}

function numOrNull(v, { min, max, name, integer = false }) {
  if (v === undefined || v === null || v === '') return { value: null };
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max || (integer && !Number.isInteger(n))) {
    return { error: `${name} must be a number ${min}–${max}` };
  }
  return { value: n };
}

// Optional field, but when present it must pass the shared age rule
// (utils/age.js) — a 2015 birth year gets a clear explanation, not a 400 code.
function validDob(v) {
  if (v === undefined || v === null || v === '') return { value: null };
  const check = checkDob(v);
  if (check.ok === false) return { error: check.message, code: check.code, friendly: true };
  return { value: check.value };
}

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    goalType: row.goal_type,
    targetWeightKg: row.target_weight_kg != null ? Number(row.target_weight_kg) : null,
    pace: row.pace,
    focus: row.focus,
    activityLevel: row.activity_level,
    heightCm: row.height_cm != null ? Number(row.height_cm) : null,
    weightKg: row.weight_kg != null ? Number(row.weight_kg) : null,
    bmi: row.bmi != null ? Number(row.bmi) : null,
    dob: row.dob ? isoDate(row.dob) : null,
    sex: row.sex,
    exerciseFreq: row.exercise_freq,
    sleepHours: row.sleep_hours != null ? Number(row.sleep_hours) : null,
    secondaryGoals: splitGoals(row.secondary_goals),
    targetDate: row.target_date ? isoDate(row.target_date) : null,
    experienceLevel: row.experience_level || null,
    dailyKcal: row.daily_kcal != null ? Number(row.daily_kcal) : null,
    proteinG: row.protein_g != null ? Number(row.protein_g) : null,
    carbsG: row.carbs_g != null ? Number(row.carbs_g) : null,
    fatG: row.fat_g != null ? Number(row.fat_g) : null,
    status: row.status,
    createdAt: row.created_at,
  };
}

// Carry forward body profile unless the caller overrides it (never mutate req.body)
function carriedBody(prev, overrides) {
  return {
    dob: prev.dob ? isoDate(prev.dob) : null,
    sex: prev.sex,
    heightCm: prev.height_cm,
    weightKg: prev.weight_kg,
    goalType: prev.goal_type,
    targetWeightKg: prev.target_weight_kg,
    pace: prev.pace,
    focus: prev.focus,
    activityLevel: normalizeActivity(prev.activity_level),
    exerciseFreq: prev.exercise_freq,
    sleepHours: prev.sleep_hours != null ? Number(prev.sleep_hours) : null,
    secondaryGoals: splitGoals(prev.secondary_goals),
    targetDate: prev.target_date ? isoDate(prev.target_date) : null,
    experienceLevel: prev.experience_level || null,
    // Lets the controller quietly drop carried values that no longer fit
    // (an extra goal that conflicts with the new main goal, a passed date).
    _carried: {
      secondaryGoals: overrides?.secondaryGoals === undefined,
      targetDate: overrides?.targetDate === undefined,
      activityLevel: overrides?.activityLevel === undefined && overrides?.activity_level === undefined,
    },
    ...(overrides || {}),
  };
}

function splitGoals(raw) {
  return String(raw || '').split(',').map((x) => x.trim()).filter(Boolean);
}

function isoDate(v) {
  if (v instanceof Date) {
    return `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, '0')}-${String(v.getDate()).padStart(2, '0')}`;
  }
  return String(v).slice(0, 10);
}

// POST /api/goals/:userId — create (or replace) the active goal + generate plan
async function createGoal(userId, fields) {
  const plan = generatePlan({
    weightKg: fields.weight,
    heightCm: fields.height,
    dob: fields.dob,
    sex: fields.sex?.toLowerCase(),
    activityLevel: fields.activity,
    goalType: fields.goal,
    pace: fields.pace,
    secondaryGoals: fields.secondaryGoals || [],
  });

  // Archive + insert + legacy sync must succeed or fail together —
  // otherwise a failed insert leaves the user with zero active goals.
  // Archive the old goal, retire plan-bound overrides, insert the new goal and
  // refresh the headline goal + body numbers — all or nothing.
  const row = await withTransaction(async (tx) => {
    await FitnessGoalRepo.archiveActive(userId, tx);
    await clearPlanOverrides(tx, userId);
    const created = await FitnessGoalRepo.createActive({
      userId,
      dob: fields.dob,
      sex: fields.sex?.toLowerCase() ?? null,
      heightCm: fields.height,
      weightKg: fields.weight,
      bmi: plan.bmi,
      goalType: fields.goal,
      targetWeightKg: fields.target,
      pace: fields.pace,
      focus: fields.focus,
      activityLevel: fields.activity,
      exerciseFreq: fields.exerciseFreq,
      sleepHours: fields.sleepHours ?? null,
      dailyKcal: plan.dailyKcal,
      proteinG: plan.proteinG,
      carbsG: plan.carbsG,
      fatG: plan.fatG,
      secondaryGoals: (fields.secondaryGoals || []).join(',') || null,
      targetDate: fields.targetDate || null,
      experienceLevel: fields.experienceLevel || null,
    }, tx);
    await UserRepo.setFitnessGoal(userId, fields.goal, tx);
    await UserProfileRepo.upsertBody(userId, { heightCm: fields.height, weightKg: fields.weight }, tx);
    return created;
  });
  if (!row)
    throw new AppError('Goal was saved but could not be read back', 500, 'GOAL_READBACK_FAILED');
  return { plan, goal: toRecord(row) };
}

async function updateExperience(goalId, level) {
  await FitnessGoalRepo.updateExperience(goalId, level);
}

async function getActiveGoalRow(userId) {
  return FitnessGoalRepo.findActive(userId);
}

async function getLatestBmiWeight(userId) {
  const w = await BmiRecordRepo.latestWeightKg(userId);
  return w == null ? NaN : w;
}

// Progress: current weight = latest bmi log, else goal start weight
async function computeProgress(userId, goal) {
  let currentWeight = goal.weightKg;
  try {
    const w = await getLatestBmiWeight(userId);
    if (Number.isFinite(w) && w > 0) currentWeight = w;
  } catch (err) {
    console.error('[goals] BMI lookup failed:', err.message);
  }

  let progressPct = null;
  if (
    goal.targetWeightKg != null &&
    goal.weightKg != null &&
    Number.isFinite(currentWeight) &&
    goal.targetWeightKg !== goal.weightKg
  ) {
    const total = Math.abs(goal.targetWeightKg - goal.weightKg);
    const done = Math.abs(currentWeight - goal.weightKg);
    progressPct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 100;
  }

  return { currentWeightKg: currentWeight, progressPct };
}

// PATCH /api/goals/active/:userId — edit identity fields (dob/sex) in place.
// The plan IS recomputed because BMR depends on age/sex.
async function updateActiveGoalIdentity(prev, dobVal, sexVal) {
  const plan = generatePlan({
    weightKg: Number(prev.weight_kg),
    heightCm: Number(prev.height_cm),
    dob: dobVal,
    sex: sexVal,
    activityLevel: normalizeActivity(prev.activity_level),
    goalType: prev.goal_type,
    pace: prev.pace,
    // Keep multi-goal targets (recomposition, protein) on identity edits.
    secondaryGoals: splitGoals(prev.secondary_goals),
  });

  const row = await FitnessGoalRepo.updateIdentity(prev.id, { dob: dobVal, sex: sexVal, plan });
  return toRecord(row);
}

// ── Adaptive recalibration — targets re-derive from the real body ───────────
// On onboarding, daily_kcal/macros are computed from the submitted weight.
// That body stops existing as soon as the user's real weight moves; targets
// frozen at the starting weight progressively over- or under-feed. This
// recomputes the plan engine on the LATEST weigh-in (bmi_records) whenever
// drift from the calibrated reference is significant.
//
// Threshold: >= 2 kg absolute OR >= 5% relative drift (whichever is smaller —
// an OR of the two keeps very light and very heavy users both covered).
// Baseline `weight_kg` is untouched on purpose: PROGRESS toward the target
// keeps measuring from the goal's starting point; only the nutrition targets
// move. Requires height; falls back gracefully on every missing input.
const RECAL_MIN_DRIFT_KG = 2;
const RECAL_MIN_DRIFT_PCT = 0.05;

async function recalibrateGoal(userId, { force = false } = {}) {
  const prev = await getActiveGoalRow(userId);
  if (!prev) return { recalibrated: false, reason: 'NO_ACTIVE_GOAL' };
  if (prev.height_cm == null || Number(prev.height_cm) <= 0) {
    return { recalibrated: false, reason: 'MISSING_PROFILE' };
  }
  const latest = await getLatestBmiWeight(userId); // NaN when no weigh-in yet
  if (!Number.isFinite(latest) || latest <= 0) {
    return { recalibrated: false, reason: 'NO_WEIGH_IN' };
  }

  // Reference weight = the weight the targets were last computed from.
  // calibrated_weight_kg (migration 041) when set, else the goal start weight.
  let refWeight = prev.weight_kg != null ? Number(prev.weight_kg) : null;
  try {
    const calibrated = await FitnessGoalRepo.findCalibratedWeight(prev.id);
    if (calibrated != null) refWeight = Number(calibrated);
  } catch (e) {
    console.error('[goals] recalibration lookup failed:', e.message);
    return { recalibrated: false, reason: 'ERROR' };
  }

  const driftKg = refWeight != null ? latest - refWeight : 0;
  const driftPct = refWeight > 0 ? Math.abs(driftKg) / refWeight : 0;
  const significant =
    Math.abs(driftKg) >= RECAL_MIN_DRIFT_KG || driftPct >= RECAL_MIN_DRIFT_PCT;
  if (!force && !significant) {
    return { recalibrated: false, reason: 'BELOW_THRESHOLD', driftKg: Math.round(driftKg * 10) / 10 };
  }

  const plan = generatePlan({
    weightKg: latest,
    heightCm: Number(prev.height_cm),
    dob: prev.dob,
    sex: prev.sex,
    activityLevel: normalizeActivity(prev.activity_level),
    goalType: prev.goal_type,
    pace: prev.pace,
    // Recalibration must not drop the extra goals' nutrition effects.
    secondaryGoals: splitGoals(prev.secondary_goals),
  });

  const row = await withTransaction(async (tx) => {
    const updated = await FitnessGoalRepo.applyRecalibration(prev.id, plan, latest, tx);
    await clearPlanOverrides(tx, userId);
    return updated;
  });
  return {
    recalibrated: true,
    reason: force ? 'MANUAL' : 'DRIFT',
    driftKg: Math.round(driftKg * 10) / 10,
    plan,
    goal: toRecord(row),
  };
}

module.exports = {
  RECAL_MIN_DRIFT_KG,
  RECAL_MIN_DRIFT_PCT,
  recalibrateGoal,
  GOAL_TYPES,
  SEXES,
  PACES,
  ACTIVITY_LEVELS,
  normalizeActivity,
  LEVELS,
  enumField,
  numOrNull,
  validDob,
  parseSleepHours,
  toRecord,
  carriedBody,
  createGoal,
  getActiveGoalRow,
  updateExperience,
  getLatestBmiWeight,
  computeProgress,
  updateActiveGoalIdentity,
};
