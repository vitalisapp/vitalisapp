
const db = require('../config/db');
const { AppError } = require('../utils/errors');
const { applyTargetOverrides } = require('./nutrientGoals.service');

// Returns false when the user row does not exist, true once the profile is saved.
async function updateProfile(userId, { fullName, contact, bio, avatar }) {
  const [userResult] = await db.execute(
    'UPDATE users SET name = ? WHERE id = ?',
    [fullName, userId]
  );
  if (userResult.affectedRows === 0) {
    return false;
  }

  // FIX: height_cm / weight_kg are intentionally NOT part of this
  // update anymore. They're owned by the BMI page (POST /api/bmi/:userId),
  // which upserts them into user_profiles. Touching them here would
  // overwrite that data with null every time the user saves their
  // name/contact/bio/avatar.
  await db.execute(`
                INSERT INTO user_profiles (user_id, contact, bio, avatar_url)
                VALUES (?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    contact    = VALUES(contact),
                    bio        = VALUES(bio),
                    avatar_url = VALUES(avatar_url)
            `, [
    userId,
    contact,
    bio,
    avatar,
  ]);

  return true;
}

// Returns the profile payload, or null when the user does not exist.
async function getProfile(userId) {
  // height_cm / weight_kg still selected here — Profile page reads
  // them read-only; they're written only from the BMI page.
  const [rows] = await db.execute(`
                SELECT 
                    u.name     AS fullName,
                    u.email,
                    u.phone,
                    u.phone_verified_at,
                    p.contact,
                    p.bio,
                    p.avatar_url,
                    p.height_cm,
                    p.weight_kg
                FROM users u
                LEFT JOIN user_profiles p ON u.id = p.user_id
                WHERE u.id = ?
            `, [userId]);

  if (rows.length === 0) {
    return null;
  }

  // Attach active onboarding/fitness goal if exists (used by Profile page)
  let onboarding = null;
  try {
    const [gRows] = await db.execute(
      `SELECT goal_type, target_weight_kg, pace, focus, activity_level,
                        height_cm, weight_kg, bmi, dob, sex,
                        exercise_freq,
                        daily_kcal, protein_g, carbs_g, fat_g, status, created_at
                 FROM fitness_goals WHERE user_id = ? AND status = 'active' ORDER BY id DESC LIMIT 1`,
      [userId]
    );
    if (gRows.length) {
      const g = gRows[0];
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
        secondaryGoals: [],
        targetDate: null,
        experienceLevel: null,
      };
      // Revision #5: extra goals (+ target date / level) so the Profile shows
      // every goal and Change Goal never wipes them. Separate query: these
      // columns arrive in later migrations and must not break the profile.
      try {
        const [[extra]] = await db.execute(
          `SELECT secondary_goals, target_date, experience_level FROM fitness_goals
            WHERE user_id = ? AND status = 'active' ORDER BY id DESC LIMIT 1`,
          [userId]
        );
        if (extra) {
          onboarding.secondaryGoals = String(extra.secondary_goals || '').split(',').map((x) => x.trim()).filter(Boolean);
          onboarding.targetDate = extra.target_date ? new Date(extra.target_date).toLocaleDateString('en-CA') : null;
          onboarding.experienceLevel = extra.experience_level || null;
        }
      } catch (_) { /* pre-032/050 schema */ }
      // Explicit calorie/macro overrides win so Profile matches every other screen.
      onboarding = await applyTargetOverrides(userId, onboarding);
    }
  } catch (_) { /* onboarding optional */ }

  return { ...rows[0], onboarding };
}

// Save the user's own mobile number (users.phone, shared with SMS sign-up).
// `phone` is already normalized (+639XXXXXXXXX) or null to clear it.
// A changed number is not verified yet, so phone_verified_at is reset.
// Returns { changed } or throws AppError PHONE_TAKEN for a duplicate.
async function updatePhone(userId, phone) {
  const [[current]] = await db.execute('SELECT phone FROM users WHERE id = ?', [userId]);
  if (!current) return { changed: false };
  if ((current.phone || null) === (phone || null)) return { changed: false };
  try {
    await db.execute('UPDATE users SET phone = ?, phone_verified_at = NULL WHERE id = ?', [phone, userId]);
  } catch (err) {
    if (err?.code === 'ER_DUP_ENTRY') {
      throw new AppError('That mobile number is already linked to another account.', 409, 'PHONE_TAKEN');
    }
    throw err;
  }
  return { changed: true };
}

module.exports = { updateProfile, getProfile, updatePhone };
