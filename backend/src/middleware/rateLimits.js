// Central rate-limit presets (single-instance in-memory buckets).
const { rateLimit } = require('express-rate-limit');

// Bucket key: the signed-in user when verifyUser already ran, else the IP.
// Per-user keys stop classmates on one campus Wi-Fi (one NAT IP) from
// exhausting each other's limits; anonymous routes (login, register, OTP)
// have no req.user and stay IP-keyed.
function userOrIpKey(req) {
  return req.user?.id ? `u:${req.user.id}` : `ip:${req.ip}`;
}

// Extra options (keyGenerator, skipSuccessfulRequests, …) pass through to
// express-rate-limit for limiters that need a custom bucket key.
// One 429 envelope for every limiter: stable code + retryable flag + requestId.
function rateLimitHandler(message) {
  return (req, res) => {
    res.status(429).json({
      success: false,
      error: message,
      message,
      code: 'RATE_LIMITED',
      retryable: true,
      ...(req.id ? { requestId: req.id } : {}),
    });
  };
}

function makeLimiter({ windowMs, limit, message, ...options }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: rateLimitHandler(message),
    keyGenerator: userOrIpKey,
    ...options,
  });
}

const aiLimiter = () => makeLimiter({ windowMs: 15 * 60 * 1000, limit: 30, message: 'Too many AI requests. Try again later.' });
const coachLimiter = () => makeLimiter({ windowMs: 15 * 60 * 1000, limit: 30, message: 'Too many coach requests. Try again later.' });
const feedbackLimiter = () => makeLimiter({ windowMs: 60 * 60 * 1000, limit: 5, message: 'Too many feedback submissions. Try again later.' });
const settingsLimiter = () => makeLimiter({ windowMs: 15 * 60 * 1000, limit: 120, message: 'Too many settings requests. Try again later.' });
const writeLimiter = () => makeLimiter({ windowMs: 15 * 60 * 1000, limit: 200, message: 'Too many requests. Try again later.' });
const messageLimiter = () => makeLimiter({ windowMs: 60 * 1000, limit: 30, message: 'Too many messages. Slow down.' });
// Session probe has its own ceiling so polling clients don't eat the shared budget.
const meLimiter = () => makeLimiter({ windowMs: 60 * 1000, limit: 300, message: 'Too many session checks. Slow down.' });
// Per-email Map in auth.controller is the second login layer.
const loginLimiter = () => makeLimiter({ windowMs: 60 * 1000, limit: 10, message: 'Too many login attempts. Try again in a minute.' });
const logoutLimiter = () => makeLimiter({ windowMs: 15 * 60 * 1000, limit: 60, message: 'Too many logout attempts. Try again later.' });

module.exports = { rateLimitHandler, makeLimiter, userOrIpKey, aiLimiter, coachLimiter, feedbackLimiter, settingsLimiter, writeLimiter, messageLimiter, meLimiter, loginLimiter, logoutLimiter };
