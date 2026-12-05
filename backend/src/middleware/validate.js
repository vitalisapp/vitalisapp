// Zod request validation — one middleware for body, params, query and headers.
//
//   router.post('/x', validate({ body: createSchema }), controller.create);
//   router.put('/:id', validate({ params: idParams, body: updateSchema }), controller.update);
//   router.get('/', validate({ query: paginationSchema }), controller.list);
//   router.post('/y', validate(createSchema), controller.y);   // shorthand: body only
//
// Behaviour:
//   * Every supplied component is checked and ALL problems are reported together.
//   * The parsed (trimmed / coerced / defaulted / stripped) value replaces the raw
//     one, so controllers only ever see validated data. Parsed values are also on
//     `req.validated.<source>`.
//   * Express 5 makes `req.query` a read-only getter — assigning to it is silently
//     ignored — so it is replaced with defineProperty. Headers are never overwritten
//     (only exposed on `req.validated.headers`).
//   * Failures go to the global error handler as AppError(400, VALIDATION_ERROR),
//     so there is no try/catch in routes or controllers.
//
// The top-level `error` is a plain-language sentence (the frontend shows it as-is);
// per-field `details` ({ path, message, in }) feed form mapping. The error handler
// adds `success:false`, `message` and `errors:[{ field, message }]`.
const { AppError } = require('../utils/errors');

// Zod's built-in messages ("Expected string, received number", "Required",
// "String must contain at least 2 character(s)") read like developer output.
// Custom schema messages ("Invalid email address", "Enter the 6-digit code")
// are already user-facing and are kept verbatim.
const DEFAULT_MSG_RE = /^(Required|Expected |Invalid input|Invalid enum value|String must|Number must|Array must|Too (small|big)|Invalid literal|Unrecognized key)/i;

const SOURCES = ['body', 'params', 'query', 'headers'];

function fieldLabel(path) {
  const last = [...path].reverse().find((p) => typeof p === 'string') || 'value';
  const words = String(last)
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .trim();
  return words || 'value';
}

function friendlyMessage(issue) {
  if (issue.message && !DEFAULT_MSG_RE.test(issue.message)) return issue.message;
  const label = fieldLabel(issue.path || []);
  const Label = label.charAt(0).toUpperCase() + label.slice(1);
  switch (issue.code) {
    case 'invalid_type':
      return issue.received === 'undefined' || issue.received === 'null'
        ? `${Label} is required.`
        : `Please enter a valid ${label}.`;
    case 'too_small':
      if (issue.type === 'string') {
        return Number(issue.minimum) <= 1
          ? `${Label} is required.`
          : `${Label} must be at least ${issue.minimum} characters.`;
      }
      if (issue.type === 'number') return `${Label} must be at least ${issue.minimum}.`;
      return `Please check the ${label} field.`;
    case 'too_big':
      if (issue.type === 'string') return `${Label} must be ${issue.maximum} characters or fewer.`;
      if (issue.type === 'number') return `${Label} must be ${issue.maximum} or less.`;
      return `Please check the ${label} field.`;
    case 'invalid_enum_value':
      return `Please choose a valid option for ${label}.`;
    case 'unrecognized_keys':
      // Key NAMES only — never the submitted values.
      return `Unexpected field: ${(issue.keys || []).join(', ')}.`;
    default:
      return `Please check the ${label} field.`;
  }
}

/** Normalise the two accepted call styles into [source, schema] pairs. */
function toEntries(schemasOrSchema, legacySource) {
  if (schemasOrSchema && typeof schemasOrSchema.safeParse === 'function') {
    return [[legacySource || 'body', schemasOrSchema]];
  }
  const entries = [];
  for (const source of SOURCES) {
    const schema = schemasOrSchema && schemasOrSchema[source];
    if (schema) entries.push([source, schema]);
  }
  for (const key of Object.keys(schemasOrSchema || {})) {
    if (!SOURCES.includes(key)) throw new Error(`validate(): unknown request component "${key}"`);
  }
  if (!entries.length) throw new Error('validate(): pass at least one of body, params, query, headers');
  return entries;
}

function assign(req, source, value) {
  if (source === 'query') {
    Object.defineProperty(req, 'query', { value, writable: true, configurable: true, enumerable: true });
  } else if (source === 'params') {
    // Merge: a params schema may cover only some of the route's parameters
    // (e.g. planId but not userId); the rest must stay available to handlers.
    req.params = { ...req.params, ...value };
  } else if (source === 'body') {
    req.body = value;
  } // headers: exposed via req.validated only
}

/**
 * @param {object | import('zod').ZodTypeAny} schemas
 *   { body?, params?, query?, headers? } or a single schema (checked against `source`)
 * @param {'body'|'params'|'query'|'headers'} [source]  only for the single-schema form
 */
function validate(schemas, source) {
  const entries = toEntries(schemas, source); // built once, outside the request path
  return (req, _res, next) => {
    const details = [];
    const parsed = {};
    for (const [src, schema] of entries) {
      // A missing body is "no fields", so the user sees which fields are required.
      const input = src === 'body' ? (req.body ?? {}) : req[src];
      const result = schema.safeParse(input);
      if (result.success) {
        parsed[src] = result.data;
      } else {
        for (const issue of result.error.issues) {
          details.push({ path: issue.path.join('.'), message: friendlyMessage(issue), in: src });
        }
      }
    }
    if (details.length) {
      return next(new AppError(details[0].message || 'Please check the highlighted fields.', 400, 'VALIDATION_ERROR', details));
    }
    for (const src of Object.keys(parsed)) assign(req, src, parsed[src]);
    req.validated = { ...(req.validated || {}), ...parsed };
    next();
  };
}

module.exports = { validate, friendlyMessage };
