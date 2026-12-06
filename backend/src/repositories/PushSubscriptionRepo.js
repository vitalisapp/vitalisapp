// push_subscriptions — one row per browser/device endpoint.
const { client, inTx, deleteBatch } = require('./_helpers');

/**
 * Register (or re-assign) a device. The endpoint hash is globally unique, so a
 * device that signs in as another account moves to that account.
 * Afterwards only the `keep` most recently seen devices per user survive.
 */
async function upsertForUser({ userId, endpointHash, endpoint, p256dh, auth, userAgent }, keep, tx) {
  await inTx(tx, async (t) => {
    await t.push_subscriptions.upsert({
      where: { endpoint_hash: endpointHash },
      create: {
        user_id: userId, endpoint_hash: endpointHash, endpoint, p256dh, auth,
        user_agent: userAgent, status: 'active', failure_count: 0,
      },
      update: {
        user_id: userId, p256dh, auth, user_agent: userAgent,
        status: 'active', failure_count: 0, last_seen_at: new Date(),
      },
    });
    const keepIds = await t.push_subscriptions.findMany({
      where: { user_id: userId },
      select: { id: true },
      orderBy: [{ last_seen_at: 'desc' }, { id: 'desc' }],
      take: keep,
    });
    await t.push_subscriptions.deleteMany({
      where: { user_id: userId, id: { notIn: keepIds.map((r) => r.id) } },
    });
  });
}

/** Delete one of the user's own devices. Returns whether a row existed. */
async function deleteOwnedByHash(endpointHash, userId, tx) {
  const { count } = await client(tx).push_subscriptions.deleteMany({
    where: { endpoint_hash: endpointHash, user_id: userId },
  });
  return count > 0;
}

async function listActive(userId, tx) {
  return client(tx).push_subscriptions.findMany({
    where: { user_id: userId, status: 'active' },
    select: { id: true, endpoint: true, p256dh: true, auth: true, failure_count: true },
  });
}

async function isActive(endpointHash, userId, tx) {
  const n = await client(tx).push_subscriptions.count({
    where: { endpoint_hash: endpointHash, user_id: userId, status: 'active' },
  });
  return n > 0;
}

async function deleteById(id, tx) {
  await client(tx).push_subscriptions.deleteMany({ where: { id } });
}

async function markSuccess(id, tx) {
  await client(tx).push_subscriptions.updateMany({
    where: { id }, data: { failure_count: 0, last_success_at: new Date() },
  });
}

/** Count a failed send; the device flips to 'failed' once it reaches `deactivateAfter` failures. */
async function markFailure(id, deactivateAfter, tx) {
  await inTx(tx, async (t) => {
    await t.push_subscriptions.updateMany({
      where: { id }, data: { failure_count: { increment: 1 }, last_failure_at: new Date() },
    });
    await t.push_subscriptions.updateMany({
      where: { id, failure_count: { gte: deactivateAfter } }, data: { status: 'failed' },
    });
  });
}

/** Retention: devices not seen since `cutoff`; with inactiveOnly only those no longer 'active'. */
async function purgeNotSeenSince(cutoff, { inactiveOnly = false, limit }, tx) {
  const where = { last_seen_at: { lt: cutoff }, ...(inactiveOnly ? { status: { not: 'active' } } : {}) };
  return deleteBatch(client(tx).push_subscriptions, where, limit);
}

module.exports = { purgeNotSeenSince, upsertForUser, deleteOwnedByHash, listActive, isActive, deleteById, markSuccess, markFailure };
