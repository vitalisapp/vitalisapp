// activity_kudos — one "kudos" per (activity, user).
const { client } = require('./_helpers');

async function exists(activityId, userId, tx) {
  const row = await client(tx).activity_kudos.findFirst({ where: { activity_id: activityId, user_id: userId }, select: { id: true } });
  return Boolean(row);
}

async function add(activityId, userId, tx) {
  await client(tx).activity_kudos.create({ data: { activity_id: activityId, user_id: userId } });
}

async function remove(activityId, userId, tx) {
  await client(tx).activity_kudos.deleteMany({ where: { activity_id: activityId, user_id: userId } });
}

async function countForActivity(activityId, tx) {
  return client(tx).activity_kudos.count({ where: { activity_id: activityId } });
}

/** Set of activity ids (from `activityIds`) this user has given kudos to. */
async function givenBy(userId, activityIds, tx) {
  if (!activityIds.length) return new Set();
  const rows = await client(tx).activity_kudos.findMany({
    where: { user_id: userId, activity_id: { in: activityIds } }, select: { activity_id: true },
  });
  return new Set(rows.map((r) => r.activity_id));
}

module.exports = { exists, add, remove, countForActivity, givenBy };
