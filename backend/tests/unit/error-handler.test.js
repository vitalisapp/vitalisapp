// Central error handling: safe envelope, no information disclosure, request ids, redaction.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const request = require('supertest');

const errorHandler = require('../../src/middleware/errorHandler');
const { notFoundHandler, normalizeError } = errorHandler;
const requestContext = require('../../src/middleware/requestContext');
const { AppError, NotFoundError, ServiceUnavailableError, UpstreamError } = require('../../src/utils/errors');
const logger = require('../../src/utils/logger');
const { makeLimiter } = require('../../src/middleware/rateLimits');

function app(routes) {
  const a = express();
  a.use(requestContext);
  a.use(express.json({ limit: '1kb' }));
  routes(a);
  a.use('/api', notFoundHandler);
  a.use(errorHandler);
  return a;
}

// Silence the (expected) error logs these tests provoke.
function quiet(fn) {
  return async () => {
    const w = process.stderr.write;
    const o = process.stdout.write;
    process.stderr.write = () => true;
    process.stdout.write = () => true;
    try { await fn(); } finally { process.stderr.write = w; process.stdout.write = o; }
  };
}

const LEAKS = /ECONN|SELECT |INSERT |stack|at Object|node_modules|C:\\|\/home\/|npm run|db:migrate|VITE_|password|secret|mysql|prisma/i;

describe('errorHandler envelope', () => {
  it('passes user-authored 4xx messages through and adds the envelope', quiet(async () => {
    const a = app((r) => r.get('/x', () => { throw new NotFoundError('Plan not found.', 'PLAN_NOT_FOUND'); }));
    const res = await request(a).get('/x');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error, 'Plan not found.');
    assert.equal(res.body.code, 'PLAN_NOT_FOUND');
    assert.ok(res.body.requestId);
    assert.equal(res.headers['x-request-id'], res.body.requestId);
  }));

  it('never leaks developer text from 5xx AppErrors (migration hints)', quiet(async () => {
    const a = app((r) => r.get('/x', () => { throw new AppError('Run the database migration (npm run db:migrate).', 503, 'NEEDS_MIGRATION_032'); }));
    const res = await request(a).get('/x');
    assert.equal(res.status, 503);
    assert.equal(res.body.code, 'SERVICE_UNAVAILABLE');
    assert.doesNotMatch(JSON.stringify(res.body), LEAKS);
  }));

  it('keeps authored copy for explicitly safe 5xx codes', quiet(async () => {
    const a = app((r) => r.get('/x', () => { throw new AppError('AI could not review this photo — try again', 502, 'AI_ANALYZE_FAILED'); }));
    const res = await request(a).get('/x');
    assert.equal(res.status, 502);
    assert.equal(res.body.code, 'AI_ANALYZE_FAILED');
    assert.match(res.body.error, /try again/);
    assert.equal(res.body.retryable, true);
  }));

  it('turns unknown exceptions into a generic 500 without message or stack', quiet(async () => {
    const a = app((r) => r.get('/x', () => { throw new Error("connect ECONNREFUSED 10.0.0.5:3306 password=hunter2 at C:\\app\\db.js"); }));
    const res = await request(a).get('/x');
    assert.equal(res.status, 500);
    assert.equal(res.body.code, 'INTERNAL_ERROR');
    assert.doesNotMatch(JSON.stringify(res.body), LEAKS);
    assert.ok(!('stack' in res.body));
  }));

  it('handles rejected async handlers (Express 5) instead of hanging', quiet(async () => {
    const a = app((r) => r.get('/x', async () => { throw new Error('boom'); }));
    const res = await request(a).get('/x');
    assert.equal(res.status, 500);
    assert.equal(res.body.success, false);
  }));

  it('maps database errors to safe business errors', quiet(async () => {
    const mk = (code, extra = {}) => Object.assign(new Error(`SQL detail ${code} SELECT * FROM users`), { code, ...extra });
    assert.deepEqual(pick(normalizeError(mk('ER_DUP_ENTRY'))), [409, 'DUPLICATE_ENTRY']);
    assert.deepEqual(pick(normalizeError(mk('P2002'))), [409, 'DUPLICATE_ENTRY']);
    assert.deepEqual(pick(normalizeError(mk('ER_NO_REFERENCED_ROW_2'))), [409, 'FK_CONSTRAINT']);
    assert.deepEqual(pick(normalizeError(mk('P2025'))), [404, 'NOT_FOUND']);
    assert.deepEqual(pick(normalizeError(mk('ER_LOCK_DEADLOCK'))), [503, 'DB_UNAVAILABLE']);
    assert.deepEqual(pick(normalizeError(mk('ECONNREFUSED'))), [503, 'DB_UNAVAILABLE']);
    assert.deepEqual(pick(normalizeError(mk('P2024'))), [503, 'DB_UNAVAILABLE']);
    assert.deepEqual(pick(normalizeError(mk('ER_BAD_FIELD_ERROR'))), [500, 'SERVER_MISCONFIGURED']);
    for (const c of ['ER_DUP_ENTRY', 'ER_BAD_FIELD_ERROR', 'ECONNREFUSED', 'P2002']) {
      assert.doesNotMatch(normalizeError(mk(c)).message, /SQL|SELECT|users/);
    }
  }));

  it('maps upstream failures to 502/504 and flags them retryable', () => {
    const t = normalizeError(Object.assign(new Error('x'), { name: 'TimeoutError' }));
    assert.deepEqual(pick(t), [504, 'UPSTREAM_TIMEOUT']);
    assert.equal(t.retryable, true);
    const u = normalizeError(new UpstreamError('provider said: invalid api key AIzaSyFAKEFAKEFAKEFAKEFAKEFAKE', { cause: new Error('raw') }));
    assert.deepEqual(pick(u), [502, 'UPSTREAM_ERROR']);
    assert.doesNotMatch(u.message, /AIza|api key/i);
    const s = normalizeError(new ServiceUnavailableError('down'));
    assert.equal(s.retryable, true);
  });

  it('returns 400 INVALID_JSON for malformed bodies without echoing the parser message', quiet(async () => {
    const a = app((r) => r.post('/x', (req, res) => res.json({ ok: true })));
    const res = await request(a).post('/x').set('Content-Type', 'application/json').send('{"a": oops');
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'INVALID_JSON');
    assert.doesNotMatch(JSON.stringify(res.body), /Unexpected token|JSON at position/);
  }));

  it('returns 413 PAYLOAD_TOO_LARGE with friendly copy (no internal limits)', quiet(async () => {
    const a = app((r) => r.post('/x', (req, res) => res.json({ ok: true })));
    const res = await request(a).post('/x').send({ blob: 'a'.repeat(5000) });
    assert.equal(res.status, 413);
    assert.equal(res.body.code, 'PAYLOAD_TOO_LARGE');
    assert.doesNotMatch(res.body.error, /MB|bodies|capped/i);
  }));

  it('404s unknown API routes through the same envelope', async () => {
    const res = await request(app(() => {})).get('/api/nope?token=abc');
    assert.equal(res.status, 404);
    assert.equal(res.body.code, 'NOT_FOUND');
    assert.equal(res.body.success, false);
    assert.ok(!res.body.path.includes('token'));
  });

  it('429 from rate limiters carries RATE_LIMITED + retryable + requestId', async () => {
    const a = express();
    a.use(requestContext);
    a.use(makeLimiter({ windowMs: 60000, limit: 1, message: 'Slow down.' }));
    a.get('/x', (req, res) => res.json({ ok: true }));
    a.use(errorHandler);
    await request(a).get('/x');
    const res = await request(a).get('/x');
    assert.equal(res.status, 429);
    assert.equal(res.body.code, 'RATE_LIMITED');
    assert.equal(res.body.retryable, true);
    assert.equal(res.body.error, 'Slow down.');
    assert.ok(res.body.requestId);
  });

  it('does not write a second response when headers are already sent', quiet(async () => {
    const a = app((r) => r.get('/x', (req, res, next) => {
      res.write('partial');
      next(new Error('late failure'));
    }));
    const res = await request(a).get('/x').buffer(true).catch((e) => e.response || { status: 200, text: '' });
    assert.ok(!String(res.text || '').includes('success'));
  }));

  it('accepts a safe inbound x-request-id and rejects an injected one', async () => {
    const a = app((r) => r.get('/x', (req, res) => res.json({ id: req.id })));
    const good = await request(a).get('/x').set('X-Request-Id', 'abc12345-trace');
    assert.equal(good.body.id, 'abc12345-trace');
    const bad = await request(a).get('/x').set('X-Request-Id', 'x\\nINJECT fake log line');
    assert.notEqual(bad.body.id, 'x\\nINJECT fake log line');
  });
});

describe('logger redaction', () => {
  it('redacts sensitive keys, secrets in strings and message bodies', () => {
    const out = logger.redact({
      password: 'hunter2',
      headers: { authorization: 'Bearer abc.def.ghi', cookie: 'sid=1' },
      body: { text: 'private chat' },
      url: 'https://user:pw@db.example.com/x?token=abc123&ok=1',
      nested: { apiKey: 'AIzaSyABCDEFGHIJKLMNOPQRSTUVWXYZ012345', keep: 'fine' },
    });
    const s = JSON.stringify(out);
    for (const secret of ['hunter2', 'Bearer abc', 'sid=1', 'private chat', 'pw@', 'abc123', 'AIzaSy']) {
      assert.ok(!s.includes(secret), `leaked: ${secret}`);
    }
    assert.equal(out.nested.keep, 'fine');
  });

  it('serialises errors with scrubbed messages', () => {
    const e = new Error('mysql://root:topsecret@host/db refused');
    const out = logger.redact({ err: e });
    assert.ok(!JSON.stringify(out).includes('topsecret'));
    assert.equal(out.err.name, 'Error');
  });
});

function pick(n) { return [n.status, n.code]; }
