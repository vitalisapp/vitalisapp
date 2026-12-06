// user_profiles — contact/bio/avatar plus the height/weight owned by the BMI page.
const { client } = require('./_helpers');

/** Save contact, bio and avatar (never touches height/weight). */
async function upsertContact(userId, { contact, bio, avatar }, tx) {
  await client(tx).user_profiles.upsert({
    where: { user_id: userId },
    create: { user_id: userId, contact, bio, avatar_url: avatar },
    update: { contact, bio, avatar_url: avatar },
  });
}

/** Save height/weight (kg, cm). */
async function upsertBody(userId, { heightCm, weightKg }, tx) {
  await client(tx).user_profiles.upsert({
    where: { user_id: userId },
    create: { user_id: userId, height_cm: heightCm, weight_kg: weightKg },
    update: { height_cm: heightCm, weight_kg: weightKg },
  });
}

/** Profile weight (kg) when positive, else null. */
async function findWeightKg(userId, tx) {
  const row = await client(tx).user_profiles.findFirst({ where: { user_id: userId, weight_kg: { gt: 0 } }, select: { weight_kg: true } });
  return row ? Number(row.weight_kg) : null;
}

module.exports = { upsertContact, upsertBody, findWeightKg };
