// email_delivery_events — latest delivery status per Brevo message id.
const { client } = require('./_helpers');

/** @returns {Promise<string|null>} stored status or null when unknown */
async function findStatus(messageId, tx) {
  const row = await client(tx).email_delivery_events.findUnique({
    where: { message_id: messageId },
    select: { status: true },
  });
  return row ? row.status : null;
}

/**
 * Record a status without letting late events regress it: 'delivered' always
 * wins, an existing 'failed' is kept unless delivery is confirmed.
 *
 * Raw upsert on purpose: Prisma's upsert cannot reference the stored value in a
 * CASE, and a read-then-write would race with concurrent Brevo webhooks.
 */
async function recordStatus(messageId, status, tx) {
  await client(tx).$executeRaw`
    INSERT INTO email_delivery_events (message_id, status) VALUES (${messageId}, ${status})
    ON DUPLICATE KEY UPDATE status = CASE
      WHEN status = 'delivered' OR VALUES(status) = 'delivered' THEN 'delivered'
      WHEN status = 'failed' THEN 'failed'
      ELSE VALUES(status) END`;
}

module.exports = { findStatus, recordStatus };
