// errorHandler.js — the ONE place an error becomes an HTTP response.
//
// Response contract (additive; `error`, `code`, `details` keep their original meaning):
//   { success:false, error:<safe text>, message:<same text>, code, requestId, retryable?, details?, errors? }
//
// Rules:
//   * Technical detail (SQL, stack, provider payloads, file paths, env hints) NEVER reaches the
//     body. It is written to the structured log together with the requestId instead.
//   * AppError with status < 500 → its message is user-authored and passes through.
//   * Everything else (unknown Error, DB/Prisma/network errors, 5xx AppError) → a generic,
//     status-appropriate message, unless the AppError opts in with `expose: true`.
const { AppError } = require('../utils/errors');
const logger = require('../utils/logger');

const GENERIC = Object.freeze({
  400: ['BAD_REQUEST', "We couldn't process that request. Please check your input and try again."],
  401: ['UNAUTHORIZED', 'Please sign in to continue.'],
  403: ['FORBIDDEN', "You don't have permission to do that."],
  404: ['NOT_FOUND', "We couldn't find what you were looking for."],
  405: ['BAD_REQUEST', "We couldn't process that request."],
  408: ['REQUEST_TIMEOUT', 'This is taking longer than expected. Please try again.'],
  409: ['CONFLICT', 'That conflicts with existing data. Please refresh and try again.'],
  413: ['PAYLOAD_TOO_LARGE', 'That upload is too large. Please choose a smaller file.'],
  415: ['UNSUPPORTED_MEDIA_TYPE', "That file type isn't supported."],
  422: ['VALIDATION_ERROR', 'Please check your input and try again.'],
  429: ['RATE_LIMITED', 'Too many requests. Please wait a moment and try again.'],
  500: ['INTERNAL_ERROR', 'Something went wrong on our end. Please try again.'],
  502: ['UPSTREAM_ERROR', "A connected service isn't responding properly. Please try again shortly."],
  503: ['SERVICE_UNAVAILABLE', 'This service is temporarily unavailable. Please try again shortly.'],
  504: ['UPSTREAM_TIMEOUT', 'This is taking longer than expected. Please try again.'],
});

const generic = (status) =>
  GENERIC[status] || (status >= 500 ? GENERIC[500] : GENERIC[400]);

// Codes that describe deployment/infra state. The code itself is a hint to attackers and
// meaningless to users, so they are reported publicly as a plain SERVICE_UNAVAILABLE.
const INFRA_CODE = /^(NEEDS_MIGRATION\w*|ACCESS_NOT_READY|SCHEMA_MISMATCH|AI_NOT_CONFIGURED|PUSH_NOT_CONFIGURED)$/;

// 5xx AppError codes whose authored message is already safe, user-facing copy.
const SAFE_5XX_MESSAGE = /^(AI_\w+|MESSAGE_SEND_FAILED|WORKOUT_START_FAILED|GOAL_READBACK_FAILED|ACCESS_CODE_FAILED|ANALYSIS_UNRELIABLE)$/;

const DB_CONNECTION = new Set([
  'ECONNREFUSED', 'PROTOCOL_CONNECTION_LOST', 'ENOTFOUND', 'ECONNRESET', 'EPIPE',
  'ER_CON_COUNT_ERROR', 'ER_SERVER_SHUTDOWN', 'ETIMEDOUT',
  'P1001', 'P1002', 'P1008', 'P1017', 'P2024',
]);
const DB_BUSY = new Set(['ER_LOCK_DEADLOCK', 'ER_LOCK_WAIT_TIMEOUT', 'P2034']);
const DB_DUP = new Set(['ER_DUP_ENTRY', 'P2002']);
const DB_FK = new Set(['ER_NO_REFERENCED_ROW_2', 'ER_ROW_IS_REFERENCED_2', 'P2003', 'P2014']);
const DB_BAD_DATA = new Set(['ER_DATA_TOO_LONG', 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD', 'ER_BAD_NULL_ERROR', 'ER_WARN_DATA_OUT_OF_RANGE', 'P2000', 'P2011', 'P2012']);
const DB_SCHEMA = new Set(['ER_BAD_FIELD_ERROR', 'ER_NO_SUCH_TABLE', 'P2021', 'P2022']);
const UPSTREAM_TIMEOUT = new Set(['UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT', 'ESOCKETTIMEDOUT']);

const body = (status, code, message, extra = {}) => ({ status, code, message, expected: status < 500, ...extra });

/**
 * Pure: turn any thrown value into { status, code, message, retryable, details?, errors?, expected }.
 * Exported for unit tests.
 */
function normalizeError(err) {
  const e = err && typeof err === 'object' ? err : new Error(String(err));
  const raw = e.code;

  if (e instanceof AppError) {
    const status = Number(e.status) || 500;
    if (INFRA_CODE.test(String(raw))) {
      return body(503, 'SERVICE_UNAVAILABLE', generic(503)[1], { retryable: false, expected: false });
    }
    if (status >= 500 && e.expose !== true && !SAFE_5XX_MESSAGE.test(String(raw))) {
      const [gc, gm] = generic(status);
      const code = raw && raw !== 'UNKNOWN' ? raw : gc;
      return body(status, code, gm, { retryable: e.retryable ?? (status !== 500), expected: false });
    }
    const out = body(status, raw || generic(status)[0], e.message || generic(status)[1], {
      retryable: e.retryable ?? (status === 429 || status === 503 || status === 504 || status === 502),
      retryAfter: e.retryAfter,
    });
    if (e.details !== undefined) out.details = e.details;
    if (e.code === 'VALIDATION_ERROR' && Array.isArray(e.details)) {
      out.errors = e.details.map((d) => ({ field: d.path, message: d.message }));
    }
    return out;
  }

  // body-parser / http-errors
  if (e.type === 'entity.too.large' || e.status === 413 || e.statusCode === 413) {
    return body(413, 'PAYLOAD_TOO_LARGE', generic(413)[1]);
  }
  if (e.type === 'entity.parse.failed' || (e instanceof SyntaxError && 'body' in e)) {
    return body(400, 'INVALID_JSON', "We couldn't read that request. Please try again.");
  }
  if (e.type === 'encoding.unsupported' || e.type === 'charset.unsupported') {
    return body(415, 'UNSUPPORTED_MEDIA_TYPE', generic(415)[1]);
  }
  if (e.type === 'request.aborted' || e.type === 'request.size.invalid') {
    return body(400, 'BAD_REQUEST', generic(400)[1]);
  }

  // Database (mysql2 codes and Prisma codes share one table)
  if (DB_DUP.has(raw)) return body(409, 'DUPLICATE_ENTRY', 'That record already exists.');
  if (DB_FK.has(raw)) return body(409, 'FK_CONSTRAINT', 'That record is linked to other data and cannot be changed this way.');
  if (DB_BAD_DATA.has(raw)) return body(400, 'BAD_DATA', 'Some of that information is too long or in the wrong format.');
  if (raw === 'P2025') return body(404, 'NOT_FOUND', generic(404)[1]);
  if (DB_SCHEMA.has(raw)) return body(500, 'SERVER_MISCONFIGURED', generic(500)[1], { expected: false });
  if (DB_BUSY.has(raw)) return body(503, 'DB_UNAVAILABLE', generic(503)[1], { retryable: true, expected: false });
  if (DB_CONNECTION.has(raw)) return body(503, 'DB_UNAVAILABLE', generic(503)[1], { retryable: true, expected: false });

  // Outbound HTTP (AI providers, SMS, mail, maps)
  if (UPSTREAM_TIMEOUT.has(raw) || e.name === 'TimeoutError') {
    return body(504, 'UPSTREAM_TIMEOUT', generic(504)[1], { retryable: true, expected: false });
  }
  if (e.name === 'AbortError') return body(499, 'REQUEST_ABORTED', 'Request cancelled.', { expected: true, silent: true });

  // Plain Error carrying an HTTP status (e.g. from third-party middleware): trust the status,
  // never the message.
  const status = Number(e.status || e.statusCode);
  if (Number.isInteger(status) && status >= 400 && status < 600) {
    const [gc, gm] = generic(status);
    return body(status, gc, gm, { retryable: status === 429 || status >= 502 });
  }

  return body(500, 'INTERNAL_ERROR', generic(500)[1], { expected: false });
}

function errorHandler(err, req, res, next) {
  const n = normalizeError(err);
  const requestId = req.id || logger.getContext()?.requestId;

  // Log: unexpected → error with stack; expected 4xx → quiet (debug) except security-relevant ones.
  const fields = {
    method: req.method,
    route: req.route?.path ? `${req.baseUrl || ''}${req.route.path}` : req.originalUrl?.split('?')[0],
    status: n.status,
    code: n.code,
    uid: req.user?.id,
    err,
  };
  if (!n.expected) logger.error('request failed', fields);
  else if (n.status === 401 || n.status === 403 || n.status === 429) logger.warn('request rejected', { ...fields, err: undefined });
  else logger.debug('request rejected', { ...fields, err: undefined });

  // Headers already sent (streaming/SSE): a second JSON body would throw. Close the socket.
  if (res.headersSent) {
    try { res.end(); } catch { /* noop */ }
    if (!res.writableEnded && typeof next === 'function') return next(err);
    return undefined;
  }
  if (n.silent) return res.status(400).end();

  const payload = {
    success: false,
    error: n.message,
    message: n.message,
    code: n.code,
    ...(requestId ? { requestId } : {}),
    ...(n.retryable ? { retryable: true } : {}),
    ...(n.details !== undefined ? { details: n.details } : {}),
    ...(n.errors ? { errors: n.errors } : {}),
  };
  if (n.retryAfter) res.setHeader('Retry-After', String(n.retryAfter));
  res.status(n.status).json(payload);
  return undefined;
}

/** 404 for unknown /api routes, through the same envelope. */
function notFoundHandler(req, res) {
  const requestId = req.id || logger.getContext()?.requestId;
  res.status(404).json({
    success: false,
    error: 'Not found',
    message: "We couldn't find what you were looking for.",
    code: 'NOT_FOUND',
    ...(requestId ? { requestId } : {}),
    path: req.originalUrl?.split('?')[0],
  });
}

module.exports = errorHandler;
module.exports.errorHandler = errorHandler;
module.exports.notFoundHandler = notFoundHandler;
module.exports.normalizeError = normalizeError;
