// Access log: METHOD path -> status (duration ms) | userId if authed.
// Uses the res 'finish' event (not a res.end patch) so SSE/streams stay intact.
//   development: every request.
//   production : only failures (>= 500) and slow requests, unless DEBUG is set — keeps hosting
//                logs small while still surfacing what matters. Errors themselves are logged,
//                with stack + requestId, by errorHandler.
const logger = require('../utils/logger');

const SLOW_MS = 3000;

module.exports = function requestLogger(req, res, next) {
  const prod = process.env.NODE_ENV === 'production' && !process.env.DEBUG;
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    const status = res.statusCode;
    if (prod && status < 500 && ms < SLOW_MS) return;
    // Never log secrets: email-verify tokens and OTPs must not land in logs.
    const safeUrl = String(req.originalUrl || '').replace(/([?&](token|otp|resetToken)=)[^&]*/gi, '$1[REDACTED]');
    const level = status >= 500 ? 'error' : status >= 400 || ms >= SLOW_MS ? 'warn' : 'info';
    logger[level]('http', { method: req.method, url: safeUrl, status, ms, uid: req.user?.id, slow: ms >= SLOW_MS || undefined });
  });
  next();
};
