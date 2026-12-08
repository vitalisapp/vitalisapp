// tests/unit/share-image.test.js — the share PNG is built only from the sanitized payload.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const { renderSharePng, buildSvg, projectSegments, FORMATS } = require('../../src/utils/shareImage');

const payload = {
  name: 'Run <b>&</b>',
  created_at: '2026-12-08T10:00:00.000Z',
  distance_km: 5.24,
  duration_s: 1800,
  pace: '5\'43"',
  calories: 320,
  calories_source: 'estimated',
  route_segments: [[[14.6, 121.0], [14.601, 121.001], [14.602, 121.0]]],
  route_hidden: true,
  route_unavailable_reason: null,
};

describe('shareImage', () => {
  it('renders PNGs at the configured sizes (1200x630 og, 1080x1350 portrait)', async () => {
    for (const [format, { width, height }] of Object.entries(FORMATS)) {
      const meta = await sharp(await renderSharePng(payload, format)).metadata();
      assert.equal(meta.format, 'png');
      assert.equal(meta.width, width);
      assert.equal(meta.height, height);
    }
    assert.deepEqual([FORMATS.portrait.width / FORMATS.portrait.height], [4 / 5]);
  });

  it('escapes user-controlled text so it cannot break out of the SVG', () => {
    const svg = buildSvg(payload, 'og');
    assert.ok(!svg.includes('<b>'));
    assert.ok(svg.includes('&lt;b&gt;&amp;&lt;/b&gt;'));
  });

  it('draws the route in red-orange and labels estimated calories', () => {
    const svg = buildSvg(payload, 'og');
    assert.ok(svg.includes('#FF4A1C'));
    assert.ok(svg.includes('Calories (est.)'));
  });

  it('never invents a route: hidden / missing routes get a neutral message, no polyline', () => {
    const hidden = buildSvg({ ...payload, route_segments: [], route_unavailable_reason: 'privacy' }, 'og');
    assert.ok(hidden.includes('Route hidden to protect location'));
    assert.ok(!hidden.includes('<polyline'));
    const none = buildSvg({ ...payload, route_segments: [], route_unavailable_reason: 'no_gps' }, 'og');
    assert.ok(none.includes('No GPS route recorded'));
    assert.ok(!none.includes('<polyline'));
  });

  it('keeps separate segments separate (no line across a hidden gap)', () => {
    const two = { ...payload, route_segments: [[[14.6, 121.0], [14.601, 121.001]], [[14.62, 121.02], [14.621, 121.021]]] };
    assert.equal((buildSvg(two, 'og').match(/<polyline/g) || []).length, 2);
  });

  it('fits the whole route inside the map box with padding', () => {
    const box = { x: 0, y: 0, w: 600, h: 600 };
    const [seg] = projectSegments([[[14.6, 121.0], [14.7, 121.2], [14.65, 121.1]]], box, 60);
    for (const [x, y] of seg) {
      assert.ok(x >= 60 - 1e-6 && x <= 540 + 1e-6, `x ${x}`);
      assert.ok(y >= 60 - 1e-6 && y <= 540 + 1e-6, `y ${y}`);
    }
  });

  it('omits calories when unavailable and pace when absent', () => {
    const svg = buildSvg({ ...payload, calories: null, pace: null }, 'og');
    assert.ok(!svg.includes('kcal'));
    assert.ok(svg.includes('–'));
  });
});
