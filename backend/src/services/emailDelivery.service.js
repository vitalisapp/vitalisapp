const jwt = require('jsonwebtoken');
const EmailDeliveryEventRepo = require('../repositories/EmailDeliveryEventRepo');

// Brevo's send receipt can wrap the ID in <>, while webhooks omit them.
function normalizeId(id) {
  return typeof id === 'string' ? id.trim().replace(/^<|>$/g, '') : '';
}

function trackingToken(messageId) {
  messageId = normalizeId(messageId);
  if (!messageId || !process.env.BREVO_API_KEY || !process.env.BREVO_WEBHOOK_SECRET) return null;
  return jwt.sign({ messageId, purpose: 'email-delivery' }, process.env.JWT_SECRET, {
    algorithm: 'HS256', expiresIn: '30m', audience: 'email-delivery',
  });
}

async function status(token) {
  const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], audience: 'email-delivery' });
  if (payload.purpose !== 'email-delivery' || typeof payload.messageId !== 'string') throw new Error('Invalid tracking token');
  return (await EmailDeliveryEventRepo.findStatus(payload.messageId)) || 'waiting';
}

async function record(event) {
  const messageId = normalizeId(event?.['message-id']);
  if (!messageId || messageId.length > 255) return;
  const states = {
    delivered: 'delivered', hard_bounce: 'failed', blocked: 'failed', invalid_email: 'failed', error: 'failed',
    deferred: 'delayed', soft_bounce: 'delayed', request: 'waiting',
  };
  const state = states[event.event];
  if (!state) return;
  // Late request/deferred events must not undo delivery or permanent failure.
  // A genuine delivery confirmation may supersede a previous failure.
  await EmailDeliveryEventRepo.recordStatus(messageId, state);
}

module.exports = { trackingToken, status, record };
