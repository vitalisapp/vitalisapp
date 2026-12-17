// Progressive feature unlocking (Revision #4) — DB access + orchestration.
// Rules live in utils/progression.js (pure). Levels are stored once earned
// (users.progression_level) and never go down.
const WorkoutLogRepo = require('../repositories/WorkoutLogRepo');
const WorkoutSetRepo = require('../repositories/WorkoutSetRepo');
const FitnessGoalRepo = require('../repositories/FitnessGoalRepo');
const UserRepo = require('../repositories/UserRepo');
const UserChallengeRepo = require('../repositories/UserChallengeRepo');
const { isMissingSchema } = require('../repositories/_helpers');
const { AppError } = require('../utils/errors');
const { evaluate, requiredLevelForPlan, SESSION_MIN_SECONDS, LEVELS } = require('../utils/progression');
const { CHALLENGES, getChallenge } = require('../constants/challenges');

const NEEDS_MIGRATION = () => new AppError('Progression needs database migration 061', 503, 'NEEDS_MIGRATION_061');
const CHALLENGE_MAX_AGE_HOURS = 24;

async function collectStats(userId) {
  // Independent reads run together; a missing form-score column still
  // degrades to [] exactly as before.
  const [sessions, dates, ratings, forms] = await Promise.all([
    WorkoutLogRepo.countQualifying(userId, SESSION_MIN_SECONDS),
    // Longest consistency window is 8 weeks → 9 weeks of dates is plenty.
    WorkoutLogRepo.qualifyingDaysInLastDays(userId, SESSION_MIN_SECONDS, 63),
    WorkoutLogRepo.recentRatings(userId, 5),
    WorkoutLogRepo.recentFormScores(userId, 5).catch((e) => {
      if (!isMissingSchema(e)) throw e;
      return [];
    }),
  ]);
  return {
    sessions: Number(sessions || 0),
    sessionDates: dates,
    ratings: ratings.map(Number),
    formScores: forms.map(Number),
  };
}

async function loadUserLevel(userId) {
  try {
    const row = await UserRepo.findProgression(userId);
    if (!row) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    return { stored: Number(row.progression_level) || 1, seen: Number(row.progression_seen) || 1 };
  } catch (e) {
    if (isMissingSchema(e)) throw NEEDS_MIGRATION();
    throw e;
  }
}

async function isSelfAdvanced(userId) {
  try {
    return (await FitnessGoalRepo.findActiveExperienceLevel(userId)) === 'ADVANCED';
  } catch {
    return false;
  }
}

async function loadExclusions(userId) {
  try {
    const prefs = await require('./trainingPrefs.service').get(userId);
    return new Set(prefs?.excludedCategories || []);
  } catch {
    return new Set();
  }
}

/** Evaluate + persist a newly earned level. Returns { result, seen }. */
async function computeLevel(userId) {
  const [{ stored, seen }, stats, selfAdvanced] = await Promise.all([
    loadUserLevel(userId),
    collectStats(userId),
    isSelfAdvanced(userId),
  ]);
  const result = evaluate(stats, { storedLevel: stored, selfAdvanced });
  if (result.level > stored) {
    await UserRepo.raiseProgressionLevel(userId, result.level);
  }
  return { result, seen, selfAdvanced };
}

/** Current level only (for gating). */
async function currentLevel(userId) {
  return (await computeLevel(userId)).result.level;
}

async function loadCompleted(userId) {
  try {
    const rows = await UserChallengeRepo.listForUser(userId);
    return new Map(rows.map((r) => [r.challenge_key, r]));
  } catch (e) {
    if (isMissingSchema(e)) return new Map();
    throw e;
  }
}

function challengeView(c, level, done, excluded) {
  const blockedBy = c.flags.filter((f) => excluded.has(f));
  return {
    key: c.key, level: c.level, name: c.name, description: c.description, icon: c.icon,
    mode: c.mode, target: c.target, sets: c.sets ?? null, reps: c.reps ?? null, exerciseId: c.exerciseId,
    unlocked: level >= c.level,
    completed: Boolean(done),
    bestValue: done ? Number(done.best_value) || null : null,
    completedAt: done ? done.completed_at : null,
    blockedBy,
  };
}

async function getProgression(userId) {
  const { result, seen, selfAdvanced } = await computeLevel(userId);
  const [completed, excluded] = await Promise.all([loadCompleted(userId), loadExclusions(userId)]);
  const newlyUnlocked = result.levels.filter((l) => l.level > seen && l.level <= result.level).map((l) => ({ level: l.level, name: l.name, unlocks: l.unlocks }));
  return {
    ...result,
    seenLevel: seen,
    celebrate: newlyUnlocked.length > 0,
    newlyUnlocked,
    selfAdvanced,
    challenges: CHALLENGES.map((c) => challengeView(c, result.level, completed.get(c.key), excluded)),
  };
}

async function markSeen(userId) {
  try {
    await UserRepo.markProgressionSeen(userId);
  } catch (e) {
    if (isMissingSchema(e)) throw NEEDS_MIGRATION();
    throw e;
  }
  return { ok: true };
}

/**
 * Verify a challenge against a completed workout log of this user.
 * @returns {Promise<{ completed: boolean, achieved: number, target: number, firstTime?: boolean }>}
 */
async function completeChallenge(userId, key, workoutLogId) {
  const challenge = getChallenge(key);
  if (!challenge) throw new AppError('Challenge not found', 404, 'CHALLENGE_NOT_FOUND');
  const level = await currentLevel(userId);
  if (level < challenge.level) {
    throw new AppError(`Reach Level ${challenge.level} to take this challenge`, 403, 'LEVEL_LOCKED', { requiredLevel: challenge.level });
  }
  const excluded = await loadExclusions(userId);
  if (challenge.flags.some((f) => excluded.has(f))) {
    throw new AppError('This challenge conflicts with your exercise exclusions', 409, 'CHALLENGE_EXCLUDED');
  }

  const log = await WorkoutLogRepo.findForChallenge(workoutLogId, userId);
  if (!log) throw new AppError('Workout not found', 404, 'WORKOUT_NOT_FOUND');
  if (log.status !== 'completed') throw new AppError('Finish the workout first', 409, 'SESSION_NOT_COMPLETED');
  if (log.age_hours === null || Number(log.age_hours) > CHALLENGE_MAX_AGE_HOURS) {
    throw new AppError('Use a workout from the last 24 hours', 409, 'WORKOUT_TOO_OLD');
  }
  if (!challenge.workoutTypes.includes(String(log.workout_type || '').toLowerCase())) {
    throw new AppError(`This workout wasn't ${challenge.name.toLowerCase()}`, 409, 'WRONG_EXERCISE');
  }

  const duration = Number(log.duration_seconds) || 0;
  let achieved;
  if (challenge.mode === 'hold') {
    const held = await WorkoutSetRepo.sumDurationForLog(log.id, userId);
    // Held time can't exceed the session's real (unpaused) length.
    achieved = Math.min(held, duration);
  } else {
    // ≥ 1 s per rep: anything faster isn't a real rep.
    achieved = Math.min(Number(log.rep_count) || 0, duration);
  }
  if (achieved < challenge.target) return { completed: false, achieved, target: challenge.target };

  let firstTime = true;
  try {
    firstTime = await UserChallengeRepo.recordBest(userId, challenge.key, log.id, achieved);
  } catch (e) {
    if (isMissingSchema(e)) throw NEEDS_MIGRATION();
    throw e;
  }
  return { completed: true, achieved, target: challenge.target, firstTime };
}

/**
 * Gate for starting a curated plan. Users already enrolled are never
 * blocked. Pre-migration (no level columns) nothing is locked.
 */
async function assertCanStartPlan(userId, plan) {
  const required = requiredLevelForPlan(plan);
  if (required <= 1) return;
  let level;
  try {
    level = await currentLevel(userId);
  } catch (e) {
    if (e?.code === 'NEEDS_MIGRATION_061') return;
    throw e;
  }
  if (level < required) {
    const name = LEVELS.find((l) => l.level === required)?.name || `Level ${required}`;
    throw new AppError(`Unlock Level ${required} (${name}) to start this plan`, 403, 'LEVEL_LOCKED', { requiredLevel: required });
  }
}

module.exports = {
  collectStats, getProgression, markSeen, completeChallenge, currentLevel, assertCanStartPlan,
};
