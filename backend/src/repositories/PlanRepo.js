// plans — workout plans (marketplace templates and user-owned personal plans).
const { client, compat } = require('./_helpers');

/**
 * Plans the user can see (templates + their own) with `is_enrolled` 0/1, by id.
 * Rows carry every plan column, as the old `SELECT p.*` did.
 */
async function listVisibleWithEnrollment(userId, tx) {
  const rows = await client(tx).plans.findMany({
    where: { OR: [{ owner_user_id: null }, { owner_user_id: userId }] },
    include: { user_plans: { where: { user_id: userId }, select: { id: true }, take: 1 } },
    orderBy: { id: 'asc' },
  });
  return rows.map(({ user_plans: enrolled, ...plan }) => ({ ...compat(plan), is_enrolled: enrolled.length ? 1 : 0 }));
}

module.exports = { listVisibleWithEnrollment };
