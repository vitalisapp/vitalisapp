// Pure-logic tests for camera framing: preview box fit, capture crop, output size.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  ASPECT_RATIOS, FIXED_RATIOS, DEFAULT_RATIO_ID, getRatio, fitBox, cropRect, outputSize, resolveRatio,
} from "../../src/lib/cameraFraming.js";

const R = (id) => getRatio(id);
const aspect = (w, h) => w / h;
const near = (a, b, eps) => Math.abs(a - b) <= eps;

describe("ratios", () => {
  it("offers Fullscreen plus the four framings, Fullscreen by default", () => {
    assert.deepEqual(ASPECT_RATIOS.map((r) => r.id), ["full", "9:16", "4:3", "16:9", "1:1"]);
    assert.deepEqual(FIXED_RATIOS.map((r) => r.id), ["9:16", "4:3", "16:9", "1:1"]);
    assert.equal(DEFAULT_RATIO_ID, "full");
  });
  it("unknown id falls back to the default", () => {
    assert.equal(getRatio("2:1").id, "full");
    assert.equal(getRatio(undefined).id, "full");
  });
});

describe("fitBox", () => {
  it("never exceeds the available space and keeps the ratio (±1px rounding)", () => {
    const sizes = [[320, 400], [375, 560], [768, 900], [1366, 600], [1920, 900], [390, 300]];
    for (const [w, h] of sizes) for (const r of FIXED_RATIOS) {
      const b = fitBox(w, h, r);
      assert.ok(b.width <= w && b.height <= h, `${r.id} in ${w}x${h}`);
      assert.ok(near(aspect(b.width, b.height), r.w / r.h, 0.03), `${r.id} in ${w}x${h} -> ${b.width}x${b.height}`);
    }
  });
  it("uses full width when height allows, full height when it does not", () => {
    assert.deepEqual(fitBox(400, 1000, R("4:3")), { width: 400, height: 300 });
    assert.deepEqual(fitBox(1920, 600, R("9:16")), { width: 337, height: 600 });
  });
  it("portrait is not stretched across a wide desktop stage", () => {
    assert.ok(fitBox(1920, 800, R("9:16")).width < 500);
  });
  it("Fullscreen takes the whole available area", () => {
    assert.deepEqual(fitBox(390, 844, R("full")), { width: 390, height: 844 });
    assert.deepEqual(fitBox(0, 844, R("full")), { width: 0, height: 0 });
  });
  it("returns zeros for unmeasured/invalid input", () => {
    assert.deepEqual(fitBox(0, 500, R("4:3")), { width: 0, height: 0 });
    assert.deepEqual(fitBox(500, NaN, R("4:3")), { width: 0, height: 0 });
    assert.deepEqual(fitBox(500, 500, null), { width: 0, height: 0 });
  });
});

describe("cropRect", () => {
  const frames = [[1920, 1080], [1280, 720], [1080, 1920], [720, 1280], [640, 480], [1000, 1000]];
  it("is centred, inside the frame, and matches the ratio", () => {
    for (const [W, H] of frames) for (const r of FIXED_RATIOS) {
      const c = cropRect(W, H, r);
      assert.ok(c.sx >= 0 && c.sy >= 0 && c.sx + c.sw <= W && c.sy + c.sh <= H, `${r.id} ${W}x${H}`);
      assert.ok(near(aspect(c.sw, c.sh), r.w / r.h, 0.01), `${r.id} ${W}x${H} -> ${c.sw}x${c.sh}`);
      assert.ok(Math.abs(c.sx - (W - c.sw - c.sx)) <= 1 && Math.abs(c.sy - (H - c.sh - c.sy)) <= 1, "centred");
    }
  });
  it("uses the whole frame when it already has that ratio", () => {
    assert.deepEqual(cropRect(1920, 1080, R("16:9")), { sx: 0, sy: 0, sw: 1920, sh: 1080 });
    assert.deepEqual(cropRect(640, 480, R("4:3")), { sx: 0, sy: 0, sw: 640, sh: 480 });
  });
  it("crops a landscape 16:9 frame to 4:3 by trimming the sides only", () => {
    assert.deepEqual(cropRect(1920, 1080, R("4:3")), { sx: 240, sy: 0, sw: 1440, sh: 1080 });
  });
  it("maximises pixels: landscape frame -> portrait keeps full height", () => {
    const c = cropRect(1920, 1080, R("9:16"));
    assert.equal(c.sh, 1080);
    assert.equal(c.sw, 608);
  });
  it("matches what object-fit:cover shows in a box of the same ratio", () => {
    // cover scales the frame to fill the box then trims the overflow equally on both sides.
    const [W, H] = [1920, 1080];
    for (const r of FIXED_RATIOS) {
      const box = fitBox(400, 500, r);
      const scale = Math.max(box.width / W, box.height / H);
      const visibleW = box.width / scale;
      const visibleH = box.height / scale;
      const c = cropRect(W, H, r);
      assert.ok(near(c.sw, visibleW, 8) && near(c.sh, visibleH, 8), `${r.id}: crop ${c.sw}x${c.sh} vs visible ${visibleW}x${visibleH}`);
    }
  });
  it("handles degenerate input without throwing", () => {
    assert.deepEqual(cropRect(0, 0, R("4:3")), { sx: 0, sy: 0, sw: 0, sh: 0 });
  });
});

describe("outputSize", () => {
  it("caps the long side without distorting", () => {
    const o = outputSize(1440, 1080, 1600);
    assert.deepEqual(o, { width: 1440, height: 1080 });
    const big = outputSize(3000, 2000, 1600);
    assert.deepEqual(big, { width: 1600, height: 1067 });
  });
  it("never upscales", () => {
    assert.deepEqual(outputSize(608, 1080, 1600), { width: 608, height: 1080 });
  });
});

describe("resolveRatio (Fullscreen capture = what the box shows)", () => {
  it("fixed ratios resolve to themselves", () => {
    assert.equal(resolveRatio(R("16:9"), { width: 10, height: 10 }), R("16:9"));
  });
  it("Fullscreen resolves to the box proportions, and the crop matches object-cover", () => {
    const box = { width: 390, height: 844 };
    const r = resolveRatio(R("full"), box);
    assert.deepEqual([r.w, r.h], [390, 844]);
    const c = cropRect(1920, 1080, r); // landscape sensor in a tall phone box
    assert.equal(c.sh, 1080);
    assert.ok(near(c.sw / c.sh, 390 / 844, 0.01));
  });
  it("is null until the box is measured", () => {
    assert.equal(resolveRatio(R("full"), { width: 0, height: 0 }), null);
    assert.equal(resolveRatio(null, null), null);
  });
});
