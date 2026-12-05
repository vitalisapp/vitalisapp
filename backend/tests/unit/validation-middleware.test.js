// tests/unit/validation-middleware.test.js — validate() against a real Express 5 app
// (no database): body/params/query/headers, strip vs strict, error envelope, and
// that invalid requests never reach the handler.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const request = require('supertest');

const { validate } = require('../../src/middleware/validate');
const errorHandler = require('../../src/middleware/errorHandler');
const c = require('../../src/validations/common.schema');
const { z } = c;

function app(routes) {
  const a = express();
  a.use(express.json());
  routes(a);
  a.use(errorHandler);
  return a;
}

const reached = { n: 0 };
const handler = (req, res) => {
  reached.n += 1;
  res.json({ body: req.body, params: req.params, query: req.query, validated: req.validated });
};

describe('validate() — components', () => {
  it('passes parsed (trimmed/defaulted) body and strips unknown keys', async () => {
    const schema = z.object({ name: c.requiredString('Name', { max: 20 }), tag: z.string().default('General') });
    const a = app((r) => r.post('/x', validate({ body: schema }), handler));
    const res = await request(a).post('/x').send({ name: '  Ann  ', isAdmin: true });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.body, { name: 'Ann', tag: 'General' }); // isAdmin stripped (mass-assignment guard)
  });

  it('strict schemas reject unknown keys and name them without echoing values', async () => {
    const schema = z.object({ email: c.email }).strict();
    const a = app((r) => r.post('/x', validate({ body: schema }), handler));
    const res = await request(a).post('/x').send({ email: 'a@b.co', role: 'admin-secret-value' });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /Unexpected field: role/);
    assert.ok(!JSON.stringify(res.body).includes('admin-secret-value'));
  });

  it('coerces query values and exposes them to the handler (Express 5 read-only req.query)', async () => {
    const a = app((r) => r.get('/x', validate({ query: c.pagination({ defaultLimit: 20, maxLimit: 50 }) }), handler));
    const ok = await request(a).get('/x?limit=10&offset=5');
    assert.equal(ok.status, 200);
    assert.deepEqual(ok.body.query, { limit: 10, offset: 5 }); // numbers, not strings
    const def = await request(a).get('/x');
    assert.deepEqual(def.body.query, { limit: 20, offset: 0 });
  });

  it('rejects out-of-range and non-numeric query values', async () => {
    const a = app((r) => r.get('/x', validate({ query: c.pagination() }), handler));
    for (const q of ['limit=0', 'limit=51', 'limit=abc', 'limit=1.5', 'offset=-1', 'limit=']) {
      const res = await request(a).get(`/x?${q}`);
      assert.equal(res.status, 400, q);
      assert.equal(res.body.code, 'VALIDATION_ERROR', q);
    }
  });

  it('validates params, coerces ids, and keeps params it does not mention', async () => {
    const a = app((r) => r.get('/u/:userId/p/:planId', validate({ params: c.idParam('planId') }), handler));
    const res = await request(a).get('/u/7/p/42');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.params, { userId: '7', planId: 42 });
  });

  it('rejects bad ids before the handler runs', async () => {
    reached.n = 0;
    const a = app((r) => r.get('/p/:id', validate({ params: c.idParams }), handler));
    for (const id of ['abc', '0', '-3', '1.5', '1e3', '%20']) {
      const res = await request(a).get(`/p/${id}`);
      assert.equal(res.status, 400, id);
    }
    assert.equal(reached.n, 0);
  });

  it('validates headers without overwriting req.headers', async () => {
    const a = app((r) => r.get('/x', validate({ headers: z.object({ 'x-client': z.enum(['web', 'ios']) }) }), (req, res) => {
      res.json({ validated: req.validated.headers, sawHost: Boolean(req.headers.host) });
    }));
    const ok = await request(a).get('/x').set('x-client', 'web');
    assert.equal(ok.status, 200);
    assert.equal(ok.body.validated['x-client'], 'web');
    assert.equal(ok.body.sawHost, true);
    assert.equal((await request(a).get('/x').set('x-client', 'bot')).status, 400);
    assert.equal((await request(a).get('/x')).status, 400);
  });

  it('reports problems from every component together', async () => {
    const a = app((r) => r.post('/p/:id', validate({
      params: c.idParams,
      query: c.pagination(),
      body: z.object({ text: c.requiredString('Text') }),
    }), handler));
    const res = await request(a).post('/p/abc?limit=999').send({});
    assert.equal(res.status, 400);
    assert.deepEqual(res.body.details.map((d) => d.in).sort(), ['body', 'params', 'query']);
  });

  it('treats a missing body as no fields (field errors, not a crash)', async () => {
    const a = app((r) => r.post('/x', validate({ body: z.object({ text: c.requiredString('Text') }) }), handler));
    const res = await request(a).post('/x'); // no body at all
    assert.equal(res.status, 400);
    assert.equal(res.body.errors[0].field, 'text');
  });

  it('still supports the shorthand validate(schema, source)', async () => {
    const a = app((r) => {
      r.post('/b', validate(z.object({ n: c.positiveInt('n') })), handler);
      r.get('/q', validate(z.object({ n: c.positiveInt('n') }), 'query'), handler);
    });
    assert.equal((await request(a).post('/b').send({ n: '3' })).body.body.n, 3);
    assert.equal((await request(a).get('/q?n=4')).body.query.n, 4);
  });

  it('rejects a misconfigured validate() at startup, not per request', () => {
    assert.throws(() => validate({}), /at least one/);
    assert.throws(() => validate({ cookies: z.object({}) }), /unknown request component/);
  });
});

describe('validation error envelope', () => {
  const a = app((r) => r.post('/x', validate({
    body: z.object({
      user: z.object({ email: c.email, tags: z.array(z.string().max(3)).max(2) }),
      password: c.currentPassword(),
    }),
  }), handler));

  it('keeps the existing contract and adds the standard fields', async () => {
    const res = await request(a).post('/x').send({ user: { email: 'nope', tags: ['toolong'] }, password: 'hunter2-secret' });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.code, 'VALIDATION_ERROR');
    assert.equal(typeof res.body.error, 'string'); // frontend shows this as-is
    assert.equal(res.body.message, res.body.error);
    assert.ok(Array.isArray(res.body.details)); // frontend form mapping
    assert.ok(res.body.errors.every((e) => 'field' in e && 'message' in e));
  });

  it('reports nested object and array paths', async () => {
    const res = await request(a).post('/x').send({ user: { email: 'nope', tags: ['toolong', 'a', 'b'] }, password: 'x' });
    const fields = res.body.errors.map((e) => e.field);
    assert.ok(fields.includes('user.email'));
    assert.ok(fields.includes('user.tags'));
    assert.ok(fields.includes('user.tags.0') || fields.includes('user.tags'));
  });

  it('never leaks submitted secrets, stack traces or internals', async () => {
    const res = await request(a).post('/x').send({ user: { email: 'bad', tags: [] }, password: 'hunter2-secret' });
    const text = JSON.stringify(res.body);
    assert.ok(!text.includes('hunter2-secret'));
    assert.ok(!/stack|node_modules|ZodError/.test(text));
  });
});

describe('common schemas', () => {
  const ok = (s, v) => s.safeParse(v).success;

  it('positiveInt accepts numbers and digit strings only', () => {
    const s = c.positiveInt('id');
    assert.equal(s.parse(5), 5);
    assert.equal(s.parse(' 7 '), 7);
    for (const bad of ['', null, undefined, true, false, [], {}, 0, -1, 1.5, '1.5', '12abc', '1e3', NaN, Infinity]) {
      assert.equal(ok(s, bad), false, JSON.stringify(bad));
    }
  });

  it('numberInRange / intInRange enforce bounds and reject non-numbers', () => {
    const n = c.numberInRange('w', 0, 10);
    assert.equal(n.parse('2.5'), 2.5);
    assert.equal(ok(n, 11), false);
    assert.equal(ok(n, 'abc'), false);
    assert.equal(ok(n, true), false);
    assert.equal(c.intInRange('d', -5, 5).parse('-3'), -3);
    assert.equal(ok(c.intInRange('d', 1, 5), 2.5), false);
  });

  it('isoDate rejects impossible calendar dates', () => {
    assert.equal(ok(c.isoDate(), '2026-02-28'), true);
    assert.equal(ok(c.isoDate(), '2026-02-31'), false);
    assert.equal(ok(c.isoDate(), '26-02-28'), false);
  });

  it('queryBool only accepts the literal strings', () => {
    assert.equal(c.queryBool.parse('true'), true);
    assert.equal(c.queryBool.parse('false'), false);
    for (const bad of ['1', '0', 'yes', 'TRUE', '']) assert.equal(ok(c.queryBool, bad), false, bad);
  });

  it('email normalises and rejects junk; requiredString trims and bounds', () => {
    assert.equal(c.email.parse('  A@B.Co '), 'a@b.co');
    assert.equal(ok(c.email, 'not-an-email'), false);
    assert.equal(ok(c.requiredString('x', { max: 3 }), 'abcd'), false);
    assert.equal(ok(c.requiredString('x'), '   '), false);
  });
});
