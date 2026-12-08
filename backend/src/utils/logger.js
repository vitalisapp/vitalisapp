// logger.js — tiny structured logger (no dependency).
//
// * One JSON line per event in production (hosting stdout/stderr collectors parse it);
//   a readable single line in development.
// * Every line carries the current request's `requestId` automatically (AsyncLocalStorage).
// * Sensitive keys and secret-looking substrings are redacted BEFORE anything is written, so
//   a careless `logger.error('x', { body: req.body })` cannot leak a password or token.
//
// Levels: debug < info < warn < error < fatal. Override with LOG_LEVEL.
const { AsyncLocalStorage } = require('node:async_hooks');

const als = new AsyncLocalStorage();
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40, fatal: 50 };
const isProd = () => process.env.NODE_ENV === 'production';
const threshold = () =>
  LEVELS[String(process.env.LOG_LEVEL || (isProd() ? 'info' : 'debug')).toLowerCase()] ?? LEVELS.info;

const SENSITIVE_KEY =
  /(pass(word|wd)?|token|secret|authorization|cookie|api[-_]?key|^otp$|credential|jwt|private[-_]?key|connection[-_]?string|database[-_]?url|^dsn$|vapid)/i;
// Free-text bodies we never want in logs even though the key itself is not "secret".
const CONTENT_KEY = /^(body|content|text|message_?text|image_?data|image|photo|base64|data_?url|caption)$/i;

const SCRUBBERS = [
  [/(\b[a-z][a-z0-9+.-]*:\/\/)([^\s/:@]+):([^\s/@]+)@/gi, '$1[REDACTED]@'], // scheme://user:pass@host
  [/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, 'Bearer [REDACTED]'],
  [/([?&;\s](?:token|otp|key|api_?key|access_token|resetToken|password)=)[^&\s"']+/gi, '$1[REDACTED]'],
  [/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, '[REDACTED_JWT]'],
  [/\bAIza[0-9A-Za-z_-]{20,}\b/g, '[REDACTED_KEY]'],
];

function scrubString(s) {
  let out = String(s);
  for (const [re, rep] of SCRUBBERS) out = out.replace(re, rep);
  return out.length > 2000 ? `${out.slice(0, 2000)}…[truncated]` : out;
}

function serializeError(err, depth) {
  const out = {
    name: err.name,
    message: scrubString(err.message),
  };
  if (err.code !== undefined) out.code = err.code;
  if (err.status !== undefined) out.status = err.status;
  if (err.errno !== undefined) out.errno = err.errno;
  if (err.stack) out.stack = scrubString(err.stack);
  if (err.cause && depth < 3) out.cause = redact(err.cause, depth + 1);
  return out;
}

function redact(value, depth = 0, key = '') {
  if (value == null) return value;
  if (key && SENSITIVE_KEY.test(key)) return '[REDACTED]';
  if (key && CONTENT_KEY.test(key)) return '[OMITTED]';
  if (typeof value === 'string') return scrubString(value);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'function' || typeof value === 'symbol') return undefined;
  if (Buffer.isBuffer(value)) return `[Buffer ${value.length}b]`;
  if (value instanceof Error) return serializeError(value, depth);
  if (depth >= 4) return '[Object]';
  if (Array.isArray(value)) return value.slice(0, 20).map((v) => redact(v, depth + 1));
  if (value instanceof Date) return value.toISOString();
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    const r = redact(v, depth + 1, k);
    if (r !== undefined) out[k] = r;
  }
  return out;
}

function write(level, msg, fields) {
  if (LEVELS[level] < threshold()) return;
  const ctx = als.getStore();
  const safeFields = fields === undefined ? undefined : redact(fields);
  const entry = {
    time: new Date().toISOString(),
    level,
    msg: scrubString(msg),
    ...(ctx?.requestId ? { requestId: ctx.requestId } : {}),
    ...(safeFields && typeof safeFields === 'object' && !Array.isArray(safeFields) ? safeFields : safeFields !== undefined ? { data: safeFields } : {}),
  };
  const stream = LEVELS[level] >= LEVELS.error ? process.stderr : process.stdout;
  if (isProd()) {
    stream.write(`${JSON.stringify(entry)}\n`);
    return;
  }
  const { time, level: _l, msg: m, requestId, stack, ...rest } = entry;
  const rid = requestId ? ` [${requestId.slice(0, 8)}]` : '';
  const err = rest.err;
  const extra = Object.keys(rest).length ? ` ${JSON.stringify(rest.err ? { ...rest, err: undefined } : rest)}` : '';
  stream.write(`${time.slice(11, 23)} ${level.toUpperCase().padEnd(5)}${rid} ${m}${extra === ' {}' ? '' : extra}\n`);
  if (err?.stack) stream.write(`${err.stack}\n`);
}

const logger = {
  debug: (msg, fields) => write('debug', msg, fields),
  info: (msg, fields) => write('info', msg, fields),
  warn: (msg, fields) => write('warn', msg, fields),
  error: (msg, fields) => write('error', msg, fields),
  fatal: (msg, fields) => write('fatal', msg, fields),
  /** Run `fn` with a request context so every log line inside carries the requestId. */
  runWithContext: (ctx, fn) => als.run(ctx, fn),
  getContext: () => als.getStore(),
  redact,
  scrubString,
};

module.exports = logger;
