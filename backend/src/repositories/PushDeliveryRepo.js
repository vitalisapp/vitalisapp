// push_deliveries — per-device outcome of each push attempt.
const { client, deleteBatch } = require('./_helpers');

/** 'sent' = accepted by the push service, NOT proof the user saw it. */
async function record({ notificationId, subscriptionId, status, attempts, httpStatus }, tx) {
  await client(tx).push_deliveries.create({
    data: {
      notification_id: notificationId, subscription_id: subscriptionId,
      status, attempts, http_status: httpStatus,
    },
  });
}

/** Retention: delete up to `limit` delivery rows older than `cutoff`. */
async function purgeOlderThan(cutoff, limit, tx) {
  return deleteBatch(client(tx).push_deliveries, { created_at: { lt: cutoff } }, limit);
}

module.exports = { record, purgeOlderThan };
