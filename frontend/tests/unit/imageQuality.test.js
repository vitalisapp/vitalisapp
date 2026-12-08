import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  measureGray, assessQuality, createQualityStabilizer, smoothMetrics, rgbaToGray, MESSAGES,
} from '../../src/lib/imageQuality.js';
import { reliabilityLines } from '../../src/features/user/MealTracker/utils/scanReliability.js';

const W = 320;
const H = 240;
// Deterministic synthetic frames (seeded noise, no randomness at test time).
function frame(fn) {
  const g = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[y * W + x] = Math.max(0, Math.min(255, fn(x, y)));
  return g;
}
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const textured = (lo = 40, hi = 220) => frame((x, y) => (((x >> 3) + (y >> 3)) % 2 ? hi : lo) + (rnd() - 0.5) * 20);
const assess = (g, opts) => assessQuality(measureGray(g, W, H), { width: 1280, height: 720, ...opts });
const codes = (a) => a.issues.map((i) => i.code);

describe('metrics + verdicts on synthetic frames', () => {
  it('sharp, well-lit, full-frame texture is ready', () => {
    const a = assess(textured(), { mode: 'single' });
    assert.equal(a.state === 'unsuitable', false);
    assert.ok(!codes(a).includes('blurry'));
    assert.ok(!codes(a).includes('dark'));
  });
  it('flat grey = nothing visible (severe)', () => {
    const a = assess(frame(() => 128));
    assert.equal(a.state, 'unsuitable');
    assert.equal(a.message, MESSAGES.invisible);
  });
  it('dark and overexposed frames get lighting advice, severe at the extremes', () => {
    const dark = assess(frame((x, y) => 10 + (((x >> 3) + (y >> 3)) % 2 ? 12 : 0)));
    assert.equal(dark.state, 'unsuitable');
    assert.equal(dark.message, MESSAGES.dark);
    const dim = assess(textured(30, 110));
    assert.ok(codes(dim).includes('dark'));
    const white = assess(frame((x, y) => 245 + (((x >> 3) + (y >> 3)) % 2 ? 10 : 0)));
    assert.equal(white.state, 'unsuitable');
    assert.equal(white.message, MESSAGES.bright);
  });
  it('a smooth gradient is flagged blurry', () => {
    const a = assess(frame((x) => 30 + (x / W) * 190));
    assert.ok(codes(a).includes('blurry'));
  });
  it('low resolution is advisory at 400px and severe at 150px', () => {
    const g = textured();
    assert.ok(codes(assessQuality(measureGray(g, W, H), { width: 400, height: 300 })).includes('lowRes'));
    assert.equal(assessQuality(measureGray(g, W, H), { width: 150, height: 100 }).state, 'unsuitable');
  });
  it('framing hints: small subject vs whole-frame, and wide mode is more tolerant', () => {
    const small = frame((x, y) => (x > 140 && x < 180 && y > 100 && y < 140 ? (((x >> 2) + (y >> 2)) % 2 ? 220 : 60) : 128 + (rnd() - 0.5) * 2));
    const single = assess(small, { mode: 'single' });
    assert.ok(codes(single).includes('small') || codes(single).includes('invisible'));
    const wide = assess(textured(), { mode: 'wide' });
    assert.ok(!codes(wide).includes('small'));
  });
  it('framing=false (server parity) never emits framing issues', () => {
    const a = assess(frame(() => 128 + (rnd() - 0.5) * 30), { framing: false });
    assert.ok(!codes(a).includes('small') && !codes(a).includes('cropped'));
  });
  it('never returns NaN for empty or malformed input', () => {
    const m = measureGray(new Uint8Array(0), 0, 0);
    for (const v of Object.values(m)) assert.ok(typeof v === 'boolean' || Number.isFinite(v));
    assert.ok(assessQuality(m).state);
  });
  it('rgbaToGray converts luminance', () => {
    const g = rgbaToGray(new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255]), 2, 1);
    assert.deepEqual([...g], [255, 0]);
  });
});

describe('stabilizer + smoothing', () => {
  const ready = { state: 'ready', issues: [], message: MESSAGES.ready };
  const blur = { state: 'improve', issues: [], message: MESSAGES.blurry };
  it('needs repeats before changing, escalates faster than it recovers', () => {
    const s = createQualityStabilizer({ escalate: 2, recover: 3 });
    assert.equal(s.push(ready), ready);
    assert.equal(s.push(blur), ready); // 1st worse frame: not yet
    assert.equal(s.push(blur), blur); // 2nd: shown
    assert.equal(s.push(ready), blur);
    assert.equal(s.push(ready), blur);
    assert.equal(s.push(ready), ready); // 3rd recovery frame
  });
  it('a single outlier frame never flips the verdict', () => {
    const s = createQualityStabilizer();
    s.push(ready);
    s.push(blur);
    assert.equal(s.push(ready), ready);
  });
  it('smoothing blends metrics and keeps sharpness positive', () => {
    const a = { mean: 100, std: 40, darkShare: 0, brightShare: 0, sharpness: 400, coverage: 0.5, edgeCoverage: false };
    const b = { ...a, mean: 200, sharpness: 0 };
    const m = smoothMetrics(a, b);
    assert.equal(m.mean, 150);
    assert.ok(m.sharpness > 0 && m.sharpness < 400);
  });
});

describe('reliability text', () => {
  it('maps known codes in stable order and ignores unknown ones', () => {
    const lines = reliabilityLines(['portion_uncertain', 'bogus', 'estimate', 'shared_table']);
    assert.equal(lines.length, 3);
    assert.match(lines[0], /Estimated/);
    assert.deepEqual(reliabilityLines(undefined), []);
  });
});
