// requestContext — assigns every request a correlation id, returns it in `X-Request-Id`
// (so a user-reported id can be matched to a log line) and binds it to the logger context.
const { randomUUID } = require('node:crypto');
const logger = require('../utils/logger');

// Accept a client/proxy-supplied id only if it is short and harmless (no log injection).
const SAFE_ID = /^[A-Za-z0-9_-]{8,64}$/;

module.exports = function requestContext(req, res, next) {
  const incoming = req.headers['x-request-id'];
  const requestId = typeof incoming === 'string' && SAFE_ID.test(incoming) ? incoming : randomUUID();
  req.id = requestId;
  res.setHeader('X-Request-Id', requestId);
  logger.runWithContext({ requestId }, next);
};
