const ActivityLogRepo = require("../repositories/ActivityLogRepo");
const ActivityKudoRepo = require("../repositories/ActivityKudoRepo");
const tasks = require('../utils/taskNotifications');
const { estimateActivityKcal, MAX_SESSION_KCAL } = require("../utils/energyBurn");
const { getUserWeightKg, activityKcal } = require("./energy.service");
const { clientDateFromQuery } = require("../utils/clientDate");

// Revision #7 columns (migration 062). Until it runs, reads/writes fall back
// to the old shape and every value counts as an estimate.
const withSourceDefault = (r) => ({ calories_source: "estimated", local_date: null, ...r });

// M'SS" per km, or null without distance.
function paceFor(durationSec, distanceKm) {
  if (!(distanceKm > 0) || !(durationSec > 0)) return null;
  const spk = durationSec / distanceKm;
  const m = Math.floor(spk / 60);
  const s = Math.round(spk % 60);
  return s === 60 ? `${m + 1}'00"` : `${m}'${String(s).padStart(2, "0")}"`;
}

// Measured kcal wins (user typed it from a device); otherwise the server
// estimate — never the browser's live counter.
async function resolveCalories(userId, { duration, distance, measuredCalories }) {
  const measured = Number(measuredCalories);
  if (measuredCalories != null && measuredCalories !== "" && Number.isFinite(measured) && measured > 0) {
    return { calories: Math.min(Math.round(measured), MAX_SESSION_KCAL), source: "measured" };
  }
  const weightKg = await getUserWeightKg(userId);
  return { calories: estimateActivityKcal({ durationSeconds: duration, distanceKm: distance, weightKg }), source: "estimated" };
}

const ROUTE_MAX_CHARS = 64000;
const ROUTE_MAX_POINTS = 2000;

// Downsample a GPS track so it always fits the TEXT column as VALID JSON.
// Old code sliced the JSON string (corrupt) or the controller 413-rejected
// long runs outright. Stride-sampling keeps start/end + shape.
function downsampleRoute(route, maxChars = ROUTE_MAX_CHARS, maxPoints = ROUTE_MAX_POINTS) {
  if (route == null) return null;
  let pts = route;
  if (typeof pts === "string") {
    try {
      pts = JSON.parse(pts);
    } catch {
      return String(route).slice(0, maxChars);
    }
  }
  if (!Array.isArray(pts)) return null;
  if (pts.length === 0) return JSON.stringify(pts);
  let stride = Math.max(1, Math.ceil(pts.length / maxPoints));
  const sample = (s) => {
    const out = pts.filter((_, i) => i % s === 0);
    const last = pts[pts.length - 1];
    if (out[out.length - 1] !== last) out.push(last);
    return out;
  };
  let sampled = sample(stride);
  let json = JSON.stringify(sampled);
  while (json.length > maxChars && sampled.length > 2) {
    stride *= 2;
    sampled = sample(stride);
    json = JSON.stringify(sampled);
  }
  return json;
}

// Plausibility gate: avg speed over 50 km/h is GPS glitch or bad input,
// not a run/ride. Generous enough for downhill cycling sprints.
function isPlausibleActivity(durationSec, distanceKm) {
  const d = Number(durationSec);
  const dist = Number(distanceKm);
  if (!Number.isFinite(d) || !Number.isFinite(dist)) return true;
  if (d <= 0 || dist <= 0) return true;
  return dist / (d / 3600) <= 50;
}

async function saveActivity(userId, params) {
  const p =
    typeof params === "object" && params !== null && !Array.isArray(params)
      ? params
      : {};
  const uid = userId ?? p.userId ?? p.user_id;
  const duration = Math.max(0, parseInt(p.duration ?? 0) || 0);
  const distance = Math.max(0, Number(p.distance ?? 0) || 0);
  const pace = p.pace != null && p.pace !== '–' ? String(p.pace).slice(0, 20) : paceFor(duration, distance);
  const { calories, source } = await resolveCalories(uid, { duration, distance, measuredCalories: p.measured_calories });
  const localDate = clientDateFromQuery({ today: p.local_date });
  const route = downsampleRoute(p.route);
  const isGps =
    p.is_gps == null
      ? true
      : p.is_gps === true || p.is_gps === 1 || p.is_gps === "1";
  const { id } = await ActivityLogRepo.insert({
    userId: uid, duration, distance, pace, calories, isGps, route, source, localDate,
  });
  tasks.notifyTask(uid, { category: 'ACTIVITY', message: tasks.activityMessage({ duration, distance, pace, calories }) });
  return { success: true, id, calories, calories_source: source };
}

/**
 * Edit a saved activity (Revision #7). Calories are re-estimated from the new
 * duration/distance unless a measured value is given. The day's totals are
 * derived at read time, so nothing else needs updating.
 * @returns {Promise<null | { id: number, duration: number, distance: number, pace: string|null, calories: number, calories_source: string }>}
 */
async function updateActivity(id, userId, { duration, distance, measured_calories: measuredCalories }) {
  const row = await ActivityLogRepo.findOwnedBasic(id, userId);
  if (!row) return null;
  const dur = duration != null ? Math.max(0, Math.round(Number(duration)) || 0) : Number(row.duration) || 0;
  const dist = distance != null ? Math.max(0, Number(distance) || 0) : Number(row.distance) || 0;
  const pace = paceFor(dur, dist);
  const { calories, source } = await resolveCalories(userId, { duration: dur, distance: dist, measuredCalories });
  await ActivityLogRepo.updateOwned(id, userId, { duration: dur, distance: dist, pace, calories, source });
  return { id: Number(id), duration: dur, distance: dist, pace, calories, calories_source: source };
}

async function getStats(userId) {
  // Independent reads run together (one DB round trip instead of three).
  const [row, legacyRows, best] = await Promise.all([
    ActivityLogRepo.aggregateForUser(userId),
    ActivityLogRepo.listWithoutCalories(userId),
    ActivityLogRepo.findBest(userId),
  ]);
  const weightKg = legacyRows.length ? await getUserWeightKg(userId) : 0;
  const totalCalories = Math.round((Number(row.storedCalories) || 0)
    + legacyRows.reduce((sum, r) => sum + activityKcal(r, weightKg), 0));
  const { storedCalories, ...baseStats } = row;
  return { success: true, stats: { ...baseStats, totalCalories, totalRuns: row.totalActivities, bestRun: best || null } };
}

async function getDetail(id, userId) {
  const row = await ActivityLogRepo.findOwnedDetail(id, userId);
  return row ? withSourceDefault(row) : null;
}

// Same estimate as the dashboard, applied to legacy 0-kcal rows so the feed
// never claims "0 kcal" for a run that already contributes burn elsewhere.
async function withDisplayCalories(rows, userId) {
  const weightKg = rows.length ? await getUserWeightKg(userId) : 0;
  return rows.map((r) => ({
    ...r,
    calories: Number(r.calories) > 0 ? Math.round(Number(r.calories)) : activityKcal(r, weightKg),
  }));
}

async function getAllForUser(userId) {
  const rows = await ActivityLogRepo.listWithKudosCounts(userId, 100);
  const given = await ActivityKudoRepo.givenBy(userId, rows.map((r) => r.id));
  const decorated = await withDisplayCalories(rows, userId);
  return decorated.map((r) => ({
    ...withSourceDefault(r),
    kudos_count: Number(r.kudos_count || 0),
    kudos_given: given.has(r.id),
  }));
}

async function getActivityById(id) {
  return (await ActivityLogRepo.findById(id)) || null;
}

async function deleteActivity(id, userId) {
  return ActivityLogRepo.deleteOwned(id, userId);
}

async function toggleKudos(activityId, userId) {
  // Any authenticated user may kudos any activity (social feature).
  // Existence check must NOT filter by owner — only delete/detail are owner-scoped.
  const activity = await getActivityById(activityId);
  if (!activity) return null;
  let given;
  if (await ActivityKudoRepo.exists(activityId, userId)) {
    await ActivityKudoRepo.remove(activityId, userId);
    given = false;
  } else {
    await ActivityKudoRepo.add(activityId, userId);
    given = true;
  }
  const count = await ActivityKudoRepo.countForActivity(activityId);
  return { kudos: given, kudos_count: Number(count || 0) };
}

module.exports = {
  updateActivity,
  paceFor,
  ROUTE_MAX_CHARS,
  ROUTE_MAX_POINTS,
  downsampleRoute,
  isPlausibleActivity,
  saveActivity,
  getStats,
  getDetail,
  getActivityById,
  getAllForUser,
  deleteActivity,
  toggleKudos,
};
