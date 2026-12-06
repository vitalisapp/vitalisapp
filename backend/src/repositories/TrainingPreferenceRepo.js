// training_preferences — equipment, schedule and exclusions for workout planning.
// JSON columns are plain arrays on the way in and out.
const { client } = require('./_helpers');

/** @returns {Promise<object|null>} the stored row or null */
async function findByUserId(userId, tx) {
  return client(tx).training_preferences.findUnique({
    where: { user_id: userId },
    select: {
      equipment: true, preferred_days: true, session_duration_mins: true, workout_location: true,
      excluded_categories: true, excluded_exercises: true, updated_at: true,
    },
  });
}

/**
 * @param {{equipment:any[], preferredDays:any[], sessionDurationMins:number|null, workoutLocation:string|null,
 *   excludedCategories:any[], excludedExercises:any[]}} p
 */
async function upsert(userId, p, tx) {
  const values = {
    equipment: p.equipment,
    preferred_days: p.preferredDays,
    session_duration_mins: p.sessionDurationMins,
    workout_location: p.workoutLocation,
    excluded_categories: p.excludedCategories,
    excluded_exercises: p.excludedExercises,
  };
  await client(tx).training_preferences.upsert({
    where: { user_id: userId },
    create: { user_id: userId, ...values },
    update: { ...values, updated_at: new Date() },
  });
}

module.exports = { findByUserId, upsert };
