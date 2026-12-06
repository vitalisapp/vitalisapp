const { AppError } = require('../utils/errors');
const { isUniqueViolation } = require('../repositories/_helpers');
const UserRepo = require('../repositories/UserRepo');
const UserProfileRepo = require('../repositories/UserProfileRepo');
const FitnessGoalRepo = require('../repositories/FitnessGoalRepo');
const { applyTargetOverrides } = require('./nutrientGoals.service');

// Returns false when the user row does not exist, true once the profile is saved.
async function updateProfile(userId, { fullName, contact, bio, avatar }) {
  if (!(await UserRepo.updateName(userId, fullName))) {
    return false;
  }

  // height_cm / weight_kg are intentionally NOT part of this update. They're
  // owned by the BMI page (POST /api/bmi/:userId), which upserts them into
  // user_profiles. Touching them here would overwrite that data with null
  // every time the user saves their name/contact/bio/avatar.
  await UserProfileRepo.upsertContact(userId, { contact, bio, avatar });

  return true;
}

// Returns the profile payload, or null when the user does not exist.
async function getProfile(userId) {
  // height_cm / weight_kg still selected here — Profile page reads
  // them read-only; they're written only from the BMI page.
  const profile = await UserRepo.findProfileView(userId);
  if (!profile) {
    return null;
  }

  // Attach active onboarding/fitness goal if exists (used by Profile page)
  let onboarding = null;
  try {
    const g = await FitnessGoalRepo.findActive(userId);
    if (g) {
      onboarding = {
        goalType: g.goal_type,
        targetWeightKg: g.target_weight_kg != null ? Number(g.target_weight_kg) : null,
        pace: g.pace,
        focus: g.focus,
        activityLevel: g.activity_level,
        heightCm: g.height_cm != null ? Number(g.height_cm) : null,
        weightKg: g.weight_kg != null ? Number(g.weight_kg) : null,
        bmi: g.bmi != null ? Number(g.bmi) : null,
        dob: g.dob,
        sex: g.sex,
        exerciseFreq: g.exercise_freq,
        dailyKcal: g.daily_kcal != null ? Number(g.daily_kcal) : null,
        proteinG: g.protein_g != null ? Number(g.protein_g) : null,
        carbsG: g.carbs_g != null ? Number(g.carbs_g) : null,
        fatG: g.fat_g != null ? Number(g.fat_g) : null,
        status: g.status,
        createdAt: g.created_at,
        // Extra goals (+ target date / level) so the Profile shows every goal
        // and Change Goal never wipes them.
        secondaryGoals: String(g.secondary_goals || '').split(',').map((x) => x.trim()).filter(Boolean),
        targetDate: g.target_date ? new Date(g.target_date).toLocaleDateString('en-CA') : null,
        experienceLevel: g.experience_level || null,
      };
      // Explicit calorie/macro overrides win so Profile matches every other screen.
      onboarding = await applyTargetOverrides(userId, onboarding);
    }
  } catch (_) { /* onboarding optional */ }

  return { ...profile, onboarding };
}

// Save the user's own mobile number (users.phone, shared with SMS sign-up).
// `phone` is already normalized (+639XXXXXXXXX) or null to clear it.
// A changed number is not verified yet, so phone_verified_at is reset.
// Returns { changed } or throws AppError PHONE_TAKEN for a duplicate.
async function updatePhone(userId, phone) {
  const current = await UserRepo.findPhone(userId);
  if (!current) return { changed: false };
  if ((current.phone || null) === (phone || null)) return { changed: false };
  try {
    await UserRepo.setPhone(userId, phone);
  } catch (err) {
    if (isUniqueViolation(err)) {
      throw new AppError('That mobile number is already linked to another account.', 409, 'PHONE_TAKEN');
    }
    throw err;
  }
  return { changed: true };
}

module.exports = { updateProfile, getProfile, updatePhone };
