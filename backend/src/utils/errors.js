// errors.js — application error classes.
//
// `AppError(message, status, code, details)` is the original signature and is unchanged, so
// every existing `new AppError(...)` keeps working. The subclasses below are conveniences with
// sensible default status/code. Convention:
//   * status < 500  → `message` is written for the end user and is shown as-is.
//   * status >= 500 → `message` is for developers; the error handler replaces it with a safe
//     generic message unless `expose: true` is passed (use only for copy that is user-safe).
// `cause` keeps the original low-level error for the logs; it is never sent to clients.
class AppError extends Error {
  constructor(message, status = 500, code = "UNKNOWN", details = undefined, options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);
    this.name = this.constructor.name;
    this.status = status;
    this.statusCode = status; // Express convention alias
    this.isOperational = true; // vs programmer bugs (crashes)
    this.code = code;
    if (details !== undefined) this.details = details;
    if (options.expose !== undefined) this.expose = Boolean(options.expose);
    if (options.retryable !== undefined) this.retryable = Boolean(options.retryable);
    if (options.retryAfter !== undefined) this.retryAfter = options.retryAfter; // seconds
  }
}

class ValidationError extends AppError {
  constructor(message = "Please check your input and try again.", details, options) {
    super(message, 400, "VALIDATION_ERROR", details, options);
  }
}
class AuthenticationError extends AppError {
  constructor(message = "Please sign in to continue.", code = "UNAUTHORIZED", options) {
    super(message, 401, code, undefined, options);
  }
}
class AuthorizationError extends AppError {
  constructor(message = "You don't have permission to do that.", code = "FORBIDDEN", options) {
    super(message, 403, code, undefined, options);
  }
}
class NotFoundError extends AppError {
  constructor(message = "We couldn't find what you were looking for.", code = "NOT_FOUND", options) {
    super(message, 404, code, undefined, options);
  }
}
class ConflictError extends AppError {
  constructor(message = "That conflicts with existing data. Please refresh and try again.", code = "CONFLICT", options) {
    super(message, 409, code, undefined, options);
  }
}
class RateLimitError extends AppError {
  constructor(message = "Too many requests. Please wait a moment and try again.", retryAfter, options) {
    super(message, 429, "RATE_LIMITED", undefined, { retryable: true, retryAfter, ...options });
  }
}
class ServiceUnavailableError extends AppError {
  constructor(message = "This service is temporarily unavailable.", code = "SERVICE_UNAVAILABLE", options) {
    super(message, 503, code, undefined, { retryable: true, ...options });
  }
}
/** A third-party / AI provider failed (502) or timed out (504). Provider detail goes in `cause`. */
class UpstreamError extends AppError {
  constructor(message = "A connected service isn't responding properly.", { timeout = false, code, ...options } = {}) {
    super(message, timeout ? 504 : 502, code || (timeout ? "UPSTREAM_TIMEOUT" : "UPSTREAM_ERROR"), undefined, {
      retryable: true,
      ...options,
    });
  }
}

module.exports = {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  ServiceUnavailableError,
  UpstreamError,
};
