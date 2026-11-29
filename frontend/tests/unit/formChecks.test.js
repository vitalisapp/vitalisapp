// Per-exercise form checks: good reps pass, bad reps are flagged with a reason.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildFormTracker, torsoLean } from '../../src/features/user/CameraWorkout/hooks/formChecks.js';

const pt = (x, y, z = 0) => ({ x, y, z, visibility: 0.99 });
const blank = () => Array.from({ length: 33 }, () => pt(0.5, 0.5));
const side = { ready: true, side: 0, view: 'Side view' };
const rad = (d) => (d * Math.PI) / 180;

// Side-view squat. knee→ankle points down; the hip is rotated by kneeDeg.
// leanDeg tilts the shoulder forward from the hip (0 = upright).
function squatPose(kneeDeg, leanDeg = 10, view = 'Side view') {
  const p = blank();
  const knee = pt(0.5, 0.6), ankle = pt(0.5, 0.85);
  const hip = pt(0.5 + 0.25 * Math.sin(rad(kneeDeg)), 0.6 + 0.25 * Math.cos(rad(kneeDeg)));
  const shoulder = pt(hip.x + 0.3 * Math.sin(rad(leanDeg)), hip.y - 0.3 * Math.cos(rad(leanDeg)));
  p[11] = shoulder; p[23] = hip; p[25] = knee; p[27] = ankle;
  return { ...side, view, points: p };
}

// Side-view push-up. elbowDeg sets the elbow; hipDrop moves the hip below (+) or above (−) the body line.
function pushupPose(elbowDeg, hipDrop = 0) {
  const p = blank();
  const shoulder = pt(0.3, 0.5), ankle = pt(0.8, 0.5);
  const elbow = pt(0.3, 0.7);
  const wrist = pt(0.3 + 0.2 * Math.sin(rad(elbowDeg)), 0.7 - 0.2 * Math.cos(rad(elbowDeg)));
  p[11] = shoulder; p[13] = elbow; p[15] = wrist; p[27] = ankle;
  p[23] = pt(0.55, 0.5 + hipDrop);
  return { ...side, points: p };
}

function run(tracker, type, poses) {
  const reports = [];
  let t = 0;
  for (const pose of poses) {
    for (let k = 0; k < 4; k += 1) { t += 100; const r = tracker.update(type, pose, t); if (r) reports.push(r); }
  }
  return reports;
}

const squatRep = (lean, view) => [squatPose(175, lean, view), squatPose(120, lean, view), squatPose(95, lean, view), squatPose(120, lean, view), squatPose(175, lean, view)];

describe('squat form', () => {
  it('upright full squat has no issues and scores 100', () => {
    const [r] = run(buildFormTracker(), 'squat', squatRep(10));
    assert.ok(r);
    assert.deepEqual(r.issues, []);
    assert.equal(r.score, 100);
  });

  it('flags a forward-folded torso', () => {
    const [r] = run(buildFormTracker(), 'squat', squatRep(75));
    assert.equal(r.issues[0].id, 'lean');
    assert.ok(r.score < 100);
  });

  it('ignores a shallow dip that never got deep enough to count', () => {
    const reports = run(buildFormTracker(), 'squat', [squatPose(175), squatPose(130), squatPose(175)]);
    assert.equal(reports.length, 0);
  });

  it('skips the knees-in check from the side view (cannot be judged)', () => {
    const [r] = run(buildFormTracker(), 'squat', squatRep(10, 'Side view'));
    assert.ok(!r.issues.some((i) => i.id === 'knees'));
  });
});

describe('push-up form', () => {
  const rep = (drop) => [pushupPose(175), pushupPose(120), pushupPose(85, drop), pushupPose(120), pushupPose(175)];

  it('straight body passes', () => {
    const [r] = run(buildFormTracker(), 'pushup', rep(0));
    assert.ok(r);
    assert.deepEqual(r.issues, []);
  });

  it('flags sagging hips', () => {
    const [r] = run(buildFormTracker(), 'pushup', rep(0.12));
    assert.equal(r.issues[0].id, 'sag');
  });

  it('flags hips piked too high', () => {
    const [r] = run(buildFormTracker(), 'pushup', rep(-0.12));
    assert.equal(r.issues[0].id, 'pike');
  });
});

describe('tracker bookkeeping', () => {
  it('does nothing for exercises without checks or when pose is not ready', () => {
    const t = buildFormTracker();
    assert.equal(t.update('bicep_curl', squatPose(95), 100), null);
    assert.equal(t.update('squat', { ready: false }, 200), null);
    assert.equal(t.recentScore(), null);
    assert.equal(t.sessionScore(), null);
    assert.equal(t.summary(), '');
  });

  it('summary lists measured problems for the AI and score averages reps', () => {
    const t = buildFormTracker();
    run(t, 'squat', [...squatRep(10), ...squatRep(75), ...squatRep(75)]);
    assert.equal(t.reports.length, 3);
    assert.match(t.summary(), /lean: 2 of 3 reps/);
    assert.equal(t.sessionScore(), Math.round((100 + 70 + 70) / 3));
    assert.equal(t.recentScore(1), 70);
  });

  it('reset clears history', () => {
    const t = buildFormTracker();
    run(t, 'squat', squatRep(10));
    t.reset();
    assert.equal(t.reports.length, 0);
  });

  it('torsoLean is 0 upright and 90 horizontal', () => {
    assert.ok(torsoLean(pt(0.5, 0.2), pt(0.5, 0.5)) < 1);
    assert.ok(Math.abs(torsoLean(pt(0.8, 0.5), pt(0.5, 0.5)) - 90) < 1);
  });
});
