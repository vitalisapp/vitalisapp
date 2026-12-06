// users — accounts. Every query on the users table lives here.
const { Prisma, client, compat, exec } = require('./_helpers');

async function findNameById(userId, tx) {
  const row = await client(tx).users.findUnique({ where: { id: userId }, select: { name: true } });
  return row ? row.name : null;
}

/** 'YYYY-MM-DD' of the account's creation (stored calendar date), or null. */
async function findCreatedDay(userId, tx) {
  const row = await client(tx).users.findUnique({ where: { id: userId }, select: { created_at: true } });
  return row?.created_at ? row.created_at.toISOString().slice(0, 10) : null;
}

/**
 * Active, onboarded members (optionally limited to `ids`) with their latest
 * active goal type — the reminder scheduler's audience.
 * @returns {Promise<{id:number, name:string, email:string, is_verified:boolean, goal_type:string|null}[]>}
 */
async function listActiveMembersWithGoal(ids, tx) {
  const rows = await client(tx).users.findMany({
    where: {
      role: 'member', status: 'active', onboarding_completed: true,
      ...(ids ? { id: { in: ids } } : {}),
    },
    select: {
      id: true, name: true, email: true, is_verified: true,
      fitness_goals: { where: { status: 'active' }, orderBy: { id: 'desc' }, take: 1, select: { goal_type: true } },
    },
    orderBy: { id: 'asc' },
  });
  return rows.map(({ fitness_goals: goals, ...u }) => ({ ...u, goal_type: goals[0]?.goal_type ?? null }));
}

/** Rename the account. Returns false when the user does not exist. */
async function updateName(userId, name, tx) {
  const { count } = await client(tx).users.updateMany({ where: { id: userId }, data: { name } });
  return count > 0;
}

/**
 * Account + profile in one flat object (what the Profile page reads), or null.
 * Replaces the users LEFT JOIN user_profiles query.
 */
async function findProfileView(userId, tx) {
  const u = await client(tx).users.findUnique({
    where: { id: userId },
    select: {
      name: true, email: true, phone: true, phone_verified_at: true,
      user_profiles: { select: { contact: true, bio: true, avatar_url: true, height_cm: true, weight_kg: true } },
    },
  });
  if (!u) return null;
  const p = u.user_profiles;
  return compat({
    fullName: u.name, email: u.email, phone: u.phone, phone_verified_at: u.phone_verified_at,
    contact: p?.contact ?? null, bio: p?.bio ?? null, avatar_url: p?.avatar_url ?? null,
    height_cm: p?.height_cm ?? null, weight_kg: p?.weight_kg ?? null,
  });
}

/** @returns {Promise<{phone:string|null}|null>} */
async function findPhone(userId, tx) {
  return client(tx).users.findUnique({ where: { id: userId }, select: { phone: true } });
}

/** Set the phone and mark it unverified. Throws a unique violation when taken (see isUniqueViolation). */
async function setPhone(userId, phone, tx) {
  await client(tx).users.update({ where: { id: userId }, data: { phone, phone_verified_at: null } });
}

/** Denormalised headline goal shown next to the account. */
async function setFitnessGoal(userId, goal, tx) {
  await client(tx).users.update({ where: { id: userId }, data: { fitness_goal: goal } });
}

async function findEmailById(userId, tx) {
  const row = await client(tx).users.findUnique({ where: { id: userId }, select: { email: true } });
  return row ? row.email : null;
}

/** { progression_level, progression_seen } or null when the user does not exist. */
async function findProgression(userId, tx) {
  return client(tx).users.findUnique({ where: { id: userId }, select: { progression_level: true, progression_seen: true } });
}

/** Raise (never lower) the stored level. */
async function raiseProgressionLevel(userId, level, tx) {
  await exec(tx, Prisma.sql`UPDATE users SET progression_level = GREATEST(progression_level, ${level}) WHERE id = ${userId}`);
}

/** Mark the current level as seen (celebration dismissed). */
async function markProgressionSeen(userId, tx) {
  await exec(tx, Prisma.sql`UPDATE users SET progression_seen = GREATEST(progression_seen, progression_level) WHERE id = ${userId}`);
}

module.exports = {
  findProgression, raiseProgressionLevel, markProgressionSeen, findEmailById, findNameById, findCreatedDay, listActiveMembersWithGoal,
  updateName, findProfileView, findPhone, setPhone, setFitnessGoal,
};
