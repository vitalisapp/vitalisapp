const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { sanitizeRoute, parseRoute, boundsOf, haversineM } = require('../../src/utils/routePrivacy');

// ~11 m per 0.0001 deg of latitude. A straight run north from "home".
const HOME = [14.6, 121.0];
const line = (n, step = 0.0001) => Array.from({ length: n }, (_, i) => [HOME[0] + i * step, HOME[1]]);

describe('routePrivacy.sanitizeRoute', () => {
  test('removes every point within the radius of start and end', () => {
    const track = line(300); // ~3.3 km
    const r = sanitizeRoute(track, { hideEndpoints: true, radiusM: 200 });
    assert.equal(r.hidden, true);
    const end = track[track.length - 1];
    for (const p of r.segments.flat()) {
      assert.ok(haversineM(p, HOME) > 195); // 1 m rounding tolerance
      assert.ok(haversineM(p, end) > 195);
    }
  });

  test('the protected start coordinate is absent from the serialised output', () => {
    const r = sanitizeRoute(line(300), { hideEndpoints: true });
    assert.ok(!JSON.stringify(r).includes('[14.6,121]'));
  });

  test('a loop that passes the start again mid-run is cut there and split into segments', () => {
    const out = line(150);
    const back = line(150).reverse().slice(1);
    const lap2 = line(150).slice(1);
    const r = sanitizeRoute([...out, ...back, ...lap2], { hideEndpoints: true, radiusM: 150 });
    assert.ok(r.segments.length >= 2);
    for (const p of r.segments.flat()) assert.ok(haversineM(p, HOME) > 145);
  });

  test('a short route inside the protected zone is fully hidden, not exposed', () => {
    const r = sanitizeRoute(line(20), { hideEndpoints: true, radiusM: 200 });
    assert.equal(r.available, true);
    assert.equal(r.fullyHidden, true);
    assert.deepEqual(r.segments, []);
  });

  test('hideEndpoints=false keeps the whole track', () => {
    const r = sanitizeRoute(line(300), { hideEndpoints: false });
    assert.equal(r.hidden, false);
    assert.ok(r.segments.flat().length > 100);
  });

  test('a GPS gap larger than 2 km splits the line instead of joining it', () => {
    const a = line(20);
    const b = line(20).map(([la, ln]) => [la + 0.05, ln]); // ~5.5 km jump
    const r = sanitizeRoute([...a, ...b], { hideEndpoints: false });
    assert.equal(r.segments.length, 2);
  });

  test('fewer than two valid points means no route (never fabricated)', () => {
    assert.equal(sanitizeRoute(null).available, false);
    assert.equal(sanitizeRoute('not json').available, false);
    assert.equal(sanitizeRoute([[14.6, 121.0]]).available, false);
    assert.equal(sanitizeRoute([[999, 999], [1000, 1000]]).available, false);
  });

  test('accepts stored JSON strings and {lat,lng} objects', () => {
    assert.deepEqual(parseRoute(JSON.stringify([[1, 2], [3, 4]])), [[1, 2], [3, 4]]);
    assert.deepEqual(parseRoute([{ lat: 1, lng: 2 }, { latitude: 3, longitude: 4 }]), [[1, 2], [3, 4]]);
  });

  test('caps points per segment and recomputes bounds from the sanitized route', () => {
    const r = sanitizeRoute(line(1500), { hideEndpoints: true, maxPoints: 100 });
    assert.equal(r.segments.every((s) => s.length <= 101), true);
    assert.ok(boundsOf(r.segments)[0] > HOME[0]); // start zone excluded from bounds
  });
});
