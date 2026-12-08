// tests/unit/notification-paging.test.js — calendar-day window and opaque keyset cursor (no DB).
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { recentWindow, startOfZonedDay } = require('../../src/utils/calendarDay');
const { encodeCursor, decodeCursor } = require('../../src/utils/notificationCursor');

const iso = (d) => d.toISOString();

describe('recentWindow (Asia/Manila calendar days)', () => {
  it('starts at the beginning of Yesterday and ends at the beginning of Tomorrow', () => {
    // 2026-12-08 15:00 Manila = 07:00Z
    const w = recentWindow(new Date('2026-12-08T07:00:00Z'));
    assert.equal(iso(w.from), '2026-12-06T16:00:00.000Z'); // Dec 7 00:00 +08
    assert.equal(iso(w.to), '2026-12-08T16:00:00.000Z');   // Dec 9 00:00 +08
  });

  it('uses the Manila day, not the UTC day, just after local midnight', () => {
    // 2026-12-09 00:30 Manila is still Dec 8 in UTC
    const w = recentWindow(new Date('2026-12-08T16:30:00Z'));
    assert.equal(iso(w.from), '2026-12-07T16:00:00.000Z'); // Dec 8 00:00 +08
    assert.equal(iso(w.to), '2026-12-09T16:00:00.000Z');   // Dec 10 00:00 +08
  });

  it('is still the previous Manila day a minute before local midnight', () => {
    const w = recentWindow(new Date('2026-12-08T15:59:00Z')); // Dec 8 23:59 +08
    assert.equal(iso(w.to), '2026-12-08T16:00:00.000Z');
  });

  it('rolls over a year boundary', () => {
    const w = recentWindow(new Date('2026-01-01T00:10:00+08:00'));
    assert.equal(iso(w.from), '2025-12-30T16:00:00.000Z'); // Dec 31 00:00 +08
    assert.equal(iso(w.to), '2026-01-01T16:00:00.000Z');   // Jan 2 00:00 +08
  });

  it('rolls over a month boundary (incl. leap-year February)', () => {
    const w = recentWindow(new Date('2028-03-01T10:00:00+08:00'));
    assert.equal(iso(w.from), '2028-02-28T16:00:00.000Z'); // Feb 29 00:00 +08
    assert.equal(iso(w.to), '2028-03-01T16:00:00.000Z');   // Mar 2 00:00 +08
  });

  it('a notification two Manila days ago falls outside; yesterday 00:00 is inside', () => {
    const w = recentWindow(new Date('2026-12-08T07:00:00Z'));
    const inWin = (d) => d >= w.from && d < w.to;
    assert.equal(inWin(new Date('2026-12-06T15:59:59Z')), false); // Dec 6 23:59:59 +08
    assert.equal(inWin(new Date('2026-12-06T16:00:00Z')), true);  // Dec 7 00:00:00 +08
    assert.equal(inWin(new Date('2026-12-08T15:59:59Z')), true);  // Dec 8 23:59:59 +08
    assert.equal(inWin(new Date('2026-12-08T16:00:00Z')), false); // Dec 9 00:00:00 +08
  });

  it('startOfZonedDay handles overflowing day numbers', () => {
    assert.equal(iso(startOfZonedDay(2026, 12, 32)), '2026-12-31T16:00:00.000Z'); // Jan 1 2027 00:00 +08
  });
});

describe('notification cursor', () => {
  it('round-trips (created_at, id) to the second', () => {
    const row = { id: 4021, created_at: new Date('2026-12-08T03:04:05.678Z') };
    const c = decodeCursor(encodeCursor(row));
    assert.equal(c.id, 4021);
    assert.equal(iso(c.created_at), '2026-12-08T03:04:05.000Z');
  });

  it('round-trips a row without a timestamp', () => {
    assert.deepEqual(decodeCursor(encodeCursor({ id: 7, created_at: null })), { created_at: null, id: 7 });
  });

  it('is URL-safe', () => {
    assert.match(encodeCursor({ id: 999999, created_at: new Date() }), /^[A-Za-z0-9_-]+$/);
  });

  const bad = (v) => assert.throws(() => decodeCursor(v), (e) => e.code === 'INVALID_CURSOR' && e.status === 400);
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');

  it('rejects malformed values with INVALID_CURSOR', () => {
    bad('');
    bad(undefined);
    bad(123);
    bad('not base64 !!');
    bad('a'.repeat(500));
    bad(Buffer.from('not json').toString('base64url'));
    bad(enc(null));
    bad(enc([1, 2]));
  });

  it('rejects wrong shapes, types and ranges', () => {
    bad(enc({ t: 1, id: 1, extra: 1 }));
    bad(enc({ t: 1 }));
    bad(enc({ t: '1', id: 1 }));
    bad(enc({ t: 1, id: '1' }));
    bad(enc({ t: 1, id: 0 }));
    bad(enc({ t: 1, id: -5 }));
    bad(enc({ t: 1.5, id: 1 }));
    bad(enc({ t: -1, id: 1 }));
    bad(enc({ t: 99999999999999, id: 1 }));
  });
});
