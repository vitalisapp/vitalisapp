// Per-exercise form checks (squat, push-up). Pure + framework-free so it can be
// unit-tested and tuned in one place.
//
// How it works: the rep counter already knows joint angles. This tracker watches
// the SAME pose points (from assessPose) over one rep, remembers the worst
// moment (bottom of a squat, lowest point of a push-up), and when the rep ends
// it reports which checks failed. Reports feed (1) an instant local cue,
// (2) the AI coach prompt with real measurements, and (3) the form score.
//
// Checks that cannot be trusted from the current camera view are SKIPPED, never
// guessed — a missing check is better than a wrong warning.
import { angle3 } from './useRepCounter.js';

// ── Tunable thresholds (lenient on purpose) ─────────────────────────────────
export const FORM_LIMITS = {
  squat: {
    startKnee: 140,     // knee angle below this = going down
    endKnee: 160,       // back above this = standing again
    judgeKnee: 110,     // only judge reps that got this deep (real reps)
    maxLeanDeg: 60,     // torso lean from vertical at the bottom
    minKneeRatio: 0.75, // knee gap ÷ ankle gap at the bottom (front view only)
  },
  pushup: {
    startElbow: 150,
    endElbow: 155,
    judgeElbow: 105,
    minHipAngle: 160,   // shoulder–hip–ankle; below this the body is bent
    lowerHalfElbow: 140,
  },
};

const MESSAGES = {
  lean: 'Keep your chest up, do not fold forward',
  knees: 'Push your knees out over your toes',
  sag: 'Squeeze your core, your hips are sagging',
  pike: 'Lower your hips, keep a straight line',
};

const deg = (r) => (r * 180) / Math.PI;
const finite = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.y);

export function torsoLean(shoulder, hip) {
  const dx = shoulder.x - hip.x;
  const dz = (shoulder.z ?? 0) - (hip.z ?? 0);
  const dy = Math.abs(shoulder.y - hip.y);
  return deg(Math.atan2(Math.hypot(dx, dz), dy));
}

// Median of the last 3 values — same smoothing idea as the rep counter.
function smoother() {
  const buf = [];
  return (v) => {
    buf.push(v);
    if (buf.length > 3) buf.shift();
    return [...buf].sort((a, b) => a - b)[Math.floor(buf.length / 2)];
  };
}

function scoreFor(issues) {
  return Math.max(30, 100 - issues.length * 30);
}

export function buildFormTracker() {
  const reports = [];
  let win = null;       // the rep currently being watched
  let lastFrame = 0;
  let lastType = '';
  let smoothMain = smoother();

  const abort = () => { win = null; smoothMain = smoother(); };

  function squatFrame(pose, now) {
    const L = FORM_LIMITS.squat;
    const { points: p, side, view } = pose;
    const shoulder = p[11 + side], hip = p[23 + side], knee = p[25 + side], ankle = p[27 + side];
    if (![shoulder, hip, knee, ankle].every(finite)) return null;
    const ang = smoothMain(angle3(hip, knee, ankle));
    if (!Number.isFinite(ang)) return null;

    if (!win && ang < L.startKnee) win = { minKnee: ang, bottom: null, at: now };
    if (!win) return null;

    if (ang <= win.minKnee) {
      win.minKnee = ang;
      const other = (i) => p[i + (side ? -1 : 1)];
      const ankleGap = finite(other(27)) ? Math.abs(ankle.x - other(27).x) : 0;
      const kneeGap = finite(other(25)) ? Math.abs(knee.x - other(25).x) : 0;
      const bothSeen = [25, 26, 27, 28].every((i) => (p[i]?.visibility ?? 0) >= 0.5);
      win.bottom = {
        lean: torsoLean(shoulder, hip),
        kneeRatio: view === 'Front / back view' && bothSeen && ankleGap > 0.02 ? kneeGap / ankleGap : null,
      };
    }

    if (ang > L.endKnee) {
      const done = win;
      win = null;
      if (done.minKnee > L.judgeKnee || !done.bottom) return null;
      const issues = [];
      if (done.bottom.lean > L.maxLeanDeg) issues.push({ id: 'lean', message: MESSAGES.lean, value: Math.round(done.bottom.lean) });
      if (done.bottom.kneeRatio != null && done.bottom.kneeRatio < L.minKneeRatio) {
        issues.push({ id: 'knees', message: MESSAGES.knees, value: Math.round(done.bottom.kneeRatio * 100) });
      }
      return { type: 'squat', issues, score: scoreFor(issues), metrics: { kneeAngle: Math.round(done.minKnee), lean: Math.round(done.bottom.lean) } };
    }
    return null;
  }

  function pushupFrame(pose, now) {
    const L = FORM_LIMITS.pushup;
    const { points: p, side } = pose;
    const shoulder = p[11 + side], elbow = p[13 + side], wrist = p[15 + side], hip = p[23 + side], ankle = p[27 + side];
    if (![shoulder, elbow, wrist, hip, ankle].every(finite)) return null;
    const elb = smoothMain(angle3(shoulder, elbow, wrist));
    if (!Number.isFinite(elb)) return null;

    if (!win && elb < L.startElbow) win = { minElbow: elb, minHip: 180, sag: false, at: now };
    if (!win) return null;
    win.minElbow = Math.min(win.minElbow, elb);

    if (elb < L.lowerHalfElbow) {
      const hipAng = angle3(shoulder, hip, ankle);
      if (Number.isFinite(hipAng) && hipAng < win.minHip) {
        win.minHip = hipAng;
        // Is the hip below the shoulder→ankle line (sag) or above it (pike)?
        const run = ankle.x - shoulder.x;
        const t = Math.abs(run) > 1e-6 ? (hip.x - shoulder.x) / run : 0.5;
        const lineY = shoulder.y + (ankle.y - shoulder.y) * Math.max(0, Math.min(1, t));
        win.sag = hip.y > lineY;
      }
    }

    if (elb > L.endElbow) {
      const done = win;
      win = null;
      if (done.minElbow > L.judgeElbow) return null;
      const issues = [];
      if (done.minHip < L.minHipAngle) {
        issues.push(done.sag
          ? { id: 'sag', message: MESSAGES.sag, value: Math.round(done.minHip) }
          : { id: 'pike', message: MESSAGES.pike, value: Math.round(done.minHip) });
      }
      return { type: 'pushup', issues, score: scoreFor(issues), metrics: { elbowAngle: Math.round(done.minElbow), hipAngle: Math.round(done.minHip) } };
    }
    return null;
  }

  return {
    reports,

    /**
     * Feed one frame. `pose` is the assessPose() result (needs ready/points/side/view).
     * Returns a finished-rep report, or null while a rep is still in progress.
     */
    update(type, pose, now = performance.now()) {
      if (type !== lastType) { abort(); lastType = type; }
      if (type !== 'squat' && type !== 'pushup') return null;
      if (!pose?.ready || !pose.points) { abort(); return null; }
      if (now - lastFrame > 500) abort();
      lastFrame = now;
      let report = null;
      try {
        report = type === 'squat' ? squatFrame(pose, now) : pushupFrame(pose, now);
      } catch { report = null; }
      if (report) {
        reports.push(report);
        if (reports.length > 100) reports.shift();
      }
      return report;
    },

    /** Drop the rep in progress (camera lost / paused). Keeps history. */
    breakRep() { abort(); },

    /** New session or new exercise: forget everything. */
    reset() { abort(); reports.length = 0; lastType = ''; },

    /** Average score of the last `n` checked reps, or null if none yet. */
    recentScore(n = 3) {
      const last = reports.slice(-n);
      return last.length ? Math.round(last.reduce((a, r) => a + r.score, 0) / last.length) : null;
    },

    /** Session average once enough reps were checked, else null. */
    sessionScore(minReps = 3) {
      return reports.length >= minReps
        ? Math.round(reports.reduce((a, r) => a + r.score, 0) / reports.length)
        : null;
    },

    /** Plain-text facts for the AI coach prompt ('' when nothing measured yet). */
    summary(n = 5) {
      const last = reports.slice(-n);
      if (!last.length) return '';
      const flagged = last.filter((r) => r.issues.length);
      const lines = [`Last ${last.length} reps checked by the app: ${flagged.length} had form problems.`];
      const byId = new Map();
      for (const r of last) for (const i of r.issues) {
        const e = byId.get(i.id) || { count: 0, message: i.message, value: i.value };
        e.count += 1; e.value = i.value;
        byId.set(i.id, e);
      }
      for (const [id, e] of byId) lines.push(`- ${id}: ${e.count} of ${last.length} reps (${e.message}; measured ${e.value}${id === 'knees' ? '% knee-to-ankle width' : '°'})`);
      const m = last[last.length - 1].metrics;
      lines.push(`Latest rep: ${Object.entries(m).map(([k, v]) => `${k} ${v}°`).join(', ')}.`);
      return lines.join('\n');
    },
  };
}
