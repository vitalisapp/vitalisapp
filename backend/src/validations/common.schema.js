// common.schema.js — reusable Zod building blocks shared by every feature schema.
//
// Rules of thumb used across src/validations:
//   * Schemas are defined once at module load, never inside a request handler.
//   * Unknown body keys are STRIPPED (z.object default) — that is the mass-assignment
//     guard. Auth/admin write schemas opt into `.strict()` to reject them instead.
//   * No blind z.coerce: it turns "", null, [] and `true` into 0/1. Numbers and
//     booleans coming from JSON or a query string go through the helpers below.
//   * Format/shape lives here; uniqueness, ownership and other business rules stay
//     in services and database constraints.
const { z } = require('zod');
const { strongPassword } = require('../utils/passwordPolicy');

// ── strings ─────────────────────────────────────────────────────────────────
/** Required, trimmed, bounded string. */
const requiredString = (label, { min = 1, max = 255 } = {}) =>
  z
    .string({ required_error: `${label} is required.`, invalid_type_error: `${label} must be text.` })
    .trim()
    .min(min, min <= 1 ? `${label} is required.` : `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be ${max} characters or less.`);

/** Optional trimmed string (undefined stays undefined). */
const optionalString = (label, { max = 255 } = {}) =>
  z
    .string({ invalid_type_error: `${label} must be text.` })
    .trim()
    .max(max, `${label} must be ${max} characters or less.`)
    .optional();

// ── identity ────────────────────────────────────────────────────────────────
const email = z
  .string({ required_error: 'Email is required.' })
  .trim()
  .toLowerCase()
  .email('Invalid email address');

/** Name rule used at registration (matches the historical schema). */
const personName = z.string({ required_error: 'Name is required.' }).trim().min(2, 'Name too short').max(100);

/** Phone: only the shape is checked here; PH formats are normalised in phone.js/services. */
const phone = z.string().trim().max(24);

/** Full policy (12+ chars, mixed, not common) — register / change / reset. */
const newPassword = strongPassword(z);

/** Existing password typed at login or before a sensitive change. Never policy-checked. */
const currentPassword = (label = 'Password') =>
  z.string({ required_error: `${label} is required.` }).min(1, `${label} is required.`).max(128);

// ── numbers ─────────────────────────────────────────────────────────────────
const DIGITS = /^\d+$/;

/**
 * Integer id / count that may arrive as a JSON number or a numeric string
 * (route params, query strings). Rejects '', null, booleans, arrays, floats and 0.
 */
const positiveInt = (label = 'id', message) => {
  const msg = (fallback) => message || fallback;
  return z
    .union([z.number(), z.string().trim().regex(DIGITS, msg(`${label} must be a whole number.`))], {
      errorMap: () => ({ message: msg(`${label} must be a whole number.`) }),
    })
    .transform((v) => Number(v))
    .pipe(
      z
        .number({ invalid_type_error: msg(`${label} must be a whole number.`) })
        .int(msg(`${label} must be a whole number.`))
        .positive(msg(`${label} must be greater than 0.`))
        .max(Number.MAX_SAFE_INTEGER, msg(`${label} is too large.`)),
    );
};

/** Integer in [min, max], from a number or numeric string (negatives allowed when min < 0). */
const intInRange = (label, min, max, message) => {
  const msg = (fallback) => message || fallback;
  return z
    .union([z.number(), z.string().trim().regex(/^-?\d+$/, msg(`${label} must be a whole number.`))], {
      errorMap: () => ({ message: msg(`${label} must be a whole number.`) }),
    })
    .transform((v) => Number(v))
    .pipe(
      z
        .number()
        .int(msg(`${label} must be a whole number.`))
        .min(min, msg(`${label} must be at least ${min}.`))
        .max(max, msg(`${label} must be ${max} or less.`)),
    );
};

/** Finite number in [min, max] from a number or numeric string. */
const numberInRange = (label, min, max, message) => {
  const msg = (fallback) => message || fallback;
  return z
    .union([z.number(), z.string().trim().regex(/^-?\d+(\.\d+)?$/, msg(`${label} must be a number.`))], {
      errorMap: () => ({ message: msg(`${label} must be a number.`) }),
    })
    .transform((v) => Number(v))
    .pipe(
      z
        .number()
        .finite(msg(`${label} must be a number.`))
        .min(min, msg(`${label} must be at least ${min}.`))
        .max(max, msg(`${label} must be ${max} or less.`)),
    );
};

/** Treat '' as "not provided" (HTML forms send '' for an empty optional input). */
const emptyToUndefined = (schema) => z.preprocess((v) => (v === '' ? undefined : v), schema);

// ── booleans ────────────────────────────────────────────────────────────────
/** Query-string boolean: only the literal strings 'true' / 'false'. */
const queryBool = z.enum(['true', 'false']).transform((v) => v === 'true');

// ── dates ───────────────────────────────────────────────────────────────────
/** Calendar date YYYY-MM-DD (rejects 2026-02-31). */
const isoDate = (label = 'Date') =>
  z
    .string({ required_error: `${label} is required.` })
    .regex(/^\d{4}-\d{2}-\d{2}$/, `${label} must be YYYY-MM-DD.`)
    .refine((s) => {
      const d = new Date(`${s}T00:00:00Z`);
      return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
    }, `${label} is not a real date.`);

// ── route params ────────────────────────────────────────────────────────────
/** Build a params schema: idParam('planId') -> { planId: positive int }. */
const idParam = (name = 'id', message) => z.object({ [name]: positiveInt(name, message) });
const idParams = idParam('id');

// ── pagination ──────────────────────────────────────────────────────────────
/**
 * limit/offset query pair with explicit bounds.
 * @param {{ defaultLimit?: number, maxLimit?: number }} [opts]
 */
const pagination = ({ defaultLimit = 20, maxLimit = 50 } = {}) =>
  z.object({
    limit: intInRange('limit', 1, maxLimit).optional().default(defaultLimit),
    offset: intInRange('offset', 0, 1_000_000).optional().default(0),
  });

/** Enum helper that keeps `z.enum`'s tuple typing happy for plain arrays. */
const oneOf = (values, label) =>
  z.enum(/** @type {[string, ...string[]]} */ (values), {
    errorMap: () => ({ message: `Please choose a valid ${label}.` }),
  });

module.exports = {
  z,
  requiredString,
  optionalString,
  email,
  personName,
  phone,
  newPassword,
  currentPassword,
  positiveInt,
  intInRange,
  numberInRange,
  emptyToUndefined,
  queryBool,
  isoDate,
  idParam,
  idParams,
  pagination,
  oneOf,
};
