// Image quality gate: real pixel measurements on generated + sample photos, and parity with the
// live-camera implementation in the frontend. No mocks of the measurement itself.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const sharp = require('sharp');
const q = require('../../src/utils/imageQuality');

// Deterministic "photo": high-contrast regions with fine detail (seeded, so tests never flake).
async function photo({ w = 900, h = 700 } = {}) {
  let s = 12345;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const buf = Buffer.alloc(w * h * 3);
  const tiles = [[235, 205, 120], [45, 95, 50], [200, 70, 50], [250, 245, 235]];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const t = tiles[(Math.floor(x / 11) * 7 + Math.floor(y / 11) * 3) % tiles.length];
      const n = (rnd() - 0.5) * 24;
      buf[i] = Math.max(0, Math.min(255, t[0] + n));
      buf[i + 1] = Math.max(0, Math.min(255, t[1] + n));
      buf[i + 2] = Math.max(0, Math.min(255, t[2] + n));
    }
  }
  return sharp(buf, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 95 }).toBuffer();
}
const codes = (a) => a.issues.map((i) => i.code);

describe('assessImage (real pixels)', () => {
  it('accepts a sharp, well-lit, high-resolution photo as ready', async () => {
    const a = await q.assessImage(await photo());
    assert.equal(a.state, 'ready');
    assert.equal(a.message, 'Ready to capture.');
    assert.deepEqual([a.width, a.height], [900, 700]);
  });
  it('flags a blurred photo: soft is advisory, a smear is rejected with the steady-hand advice', async () => {
    const base = await photo();
    const soft = await q.assessImage(await sharp(base).blur(9).toBuffer());
    assert.equal(soft.state, 'improve');
    assert.ok(codes(soft).includes('blurry'));
    // Large-scale structure (strong contrast) that is out of focus: contrast is fine, detail is gone.
    const w = 800; const h = 600; const raw = Buffer.alloc(w * h * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = ((x >> 7) + (y >> 7)) % 2 ? 215 : 45; raw.fill(v, (y * w + x) * 3, (y * w + x) * 3 + 3); }
    const smeared = await sharp(raw, { raw: { width: w, height: h, channels: 3 } }).blur(40).jpeg().toBuffer();
    const smear = await q.assessImage(smeared);
    assert.equal(smear.state, 'unsuitable');
    assert.equal(smear.message, 'Hold your camera steady.');
  });
  it('flags dark photos with the lighting advice', async () => {
    const base = await photo();
    const dim = await q.assessImage(await sharp(base).modulate({ brightness: 0.35 }).toBuffer());
    assert.ok(codes(dim).includes('dark'));
    assert.notEqual(dim.state, 'ready');
    const black = await q.assessImage(await sharp(base).modulate({ brightness: 0.1 }).toBuffer());
    assert.equal(black.state, 'unsuitable');
    assert.equal(black.message, 'Move to a brighter area.');
  });
  it('flags overexposed photos', async () => {
    const base = await photo();
    const hot = await q.assessImage(await sharp(base).linear(1.7, 100).toBuffer());
    assert.ok(codes(hot).includes('bright'));
    assert.equal(hot.message, 'Reduce direct lighting.');
    const white = await q.assessImage(await sharp(base).linear(1, 215).toBuffer());
    assert.equal(white.state, 'unsuitable');
  });
  it('rejects a flat frame with nothing visible', async () => {
    const flat = await sharp({ create: { width: 800, height: 600, channels: 3, background: { r: 120, g: 120, b: 120 } } }).jpeg().toBuffer();
    const a = await q.assessImage(flat);
    assert.equal(a.state, 'unsuitable');
    assert.equal(a.message, 'Make sure your food is clearly visible.');
  });
  it('treats tiny images as severe and small ones as advisory', async () => {
    const base = await photo();
    const tiny = await q.assessImage(await sharp(base).resize({ width: 150 }).toBuffer());
    assert.equal(tiny.state, 'unsuitable');
    assert.ok(codes(tiny).includes('lowRes'));
    const small = await q.assessImage(await sharp(base).resize({ width: 400 }).toBuffer());
    assert.ok(codes(small).includes('lowRes'));
    assert.notEqual(small.state, 'unsuitable');
  });
  it('honours EXIF orientation for the resolution check', async () => {
    const rotated = await sharp(await photo({ w: 900, h: 300 })).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    const a = await q.assessImage(rotated);
    assert.deepEqual([a.width, a.height], [300, 900]); // portrait after rotation
  });
  it('throws for corrupted or non-image data so callers keep their decode error', async () => {
    await assert.rejects(() => q.assessImage(Buffer.from('definitely not an image')));
    const truncated = (await photo()).subarray(0, 40);
    await assert.rejects(() => q.assessImage(truncated));
  });
  it('does not turn a transparent image black', async () => {
    const clear = await sharp({ create: { width: 800, height: 600, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
    const a = await q.assessImage(clear); // flattened to white: flat + over-exposed, not "dark"
    assert.ok(!codes(a).includes('dark'));
  });
  it('summarize() exposes no internals', async () => {
    const s = q.summarize(await q.assessImage(await photo()));
    assert.deepEqual(Object.keys(s).sort(), ['issues', 'state']);
  });
});

describe('sample photos (testing-photo/)', () => {
  const dir = path.join(__dirname, '../../../testing-photo');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(jfif|jpe?g|png|webp)$/i.test(f)) : [];
  it('are measured and never classified as dark/overexposed/blurry', { skip: files.length === 0 && 'no sample photos' }, async () => {
    for (const f of files) {
      const a = await q.assessImage(path.join(dir, f));
      for (const bad of ['dark', 'bright', 'blurry', 'invisible']) assert.ok(!codes(a).includes(bad), `${f}: ${bad}`);
    }
  });
});

describe('parity with the live-camera module', () => {
  it('computes identical metrics and verdicts on the same pixels, with identical thresholds', async () => {
    const live = await import(pathToFileURL(path.join(__dirname, '../../../frontend/src/lib/imageQuality.js')).href);
    assert.deepEqual(
      { blur: live.THRESHOLDS.blur, dark: live.THRESHOLDS.dark, bright: live.THRESHOLDS.bright, contrast: live.THRESHOLDS.contrast, resolution: live.THRESHOLDS.resolution },
      q.THRESHOLDS,
    );
    for (const k of Object.keys(q.MESSAGES)) assert.equal(live.MESSAGES[k], q.MESSAGES[k], k);
    const base = await photo({ w: 640, h: 480 });
    for (const buf of [base, await sharp(base).blur(3).toBuffer(), await sharp(base).modulate({ brightness: 0.3 }).toBuffer(), await sharp(base).linear(1.7, 100).toBuffer()]) {
      const { data, info } = await sharp(buf).resize({ width: 320, height: 320, fit: 'inside' }).greyscale().raw().toBuffer({ resolveWithObject: true });
      const a = q.measureGray(data, info.width, info.height);
      const b = live.measureGray(data, info.width, info.height);
      for (const k of ['mean', 'std', 'darkShare', 'brightShare', 'sharpness']) assert.ok(Math.abs(a[k] - b[k]) < 1e-9, k);
      const va = q.assessQuality(a, { width: 640, height: 480 });
      const vb = live.assessQuality(b, { width: 640, height: 480, framing: false });
      assert.deepEqual(va, vb);
    }
  });
});
