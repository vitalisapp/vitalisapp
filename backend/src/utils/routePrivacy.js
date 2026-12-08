// routePrivacy.js — pure helpers that turn a stored GPS track into the
// privacy-filtered route that is allowed to leave the owner's account.
//
// The owner's original track in activity_logs.route is never modified. Shared
// payloads, shared images and Open Graph previews are all built from the
// output of sanitizeRoute(), so protected coordinates never reach a response.
//
// Protection rule (when hideEndpoints is on): every point within `radiusM` of
// the START or the END of the run is removed — not only the first/last few
// points, so a loop that passes your front door again mid-run is cut there
// too. Removing points can split the line; each remaining piece is returned
// as its own segment so no misleading line is drawn across a hidden gap.

const EARTH_M = 6371008.8;
const DEFAULT_RADIUS_M = 200;
// A jump this long between two consecutive stored points is a GPS gap, not
// movement (stored tracks are down-sampled, so the limit is generous).
const GAP_M = 2000;
const MAX_PREVIEW_POINTS = 150;

const rad = (d) => (d * Math.PI) / 180;

function haversineM(a, b) {
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

const validLat = (n) => Number.isFinite(n) && n >= -90 && n <= 90;
const validLng = (n) => Number.isFinite(n) && n >= -180 && n <= 180;

/** Stored JSON (string or array of [lat,lng] / {lat,lng}) -> clean [[lat,lng]]. Never throws. */
function parseRoute(route) {
  let raw = route;
  if (typeof raw === 'string') {
    try { raw = JSON.parse(raw); } catch { return []; }
  }
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const p of raw) {
    let lat;
    let lng;
    if (Array.isArray(p)) { lat = Number(p[0]); lng = Number(p[1]); }
    else if (p && typeof p === 'object') { lat = Number(p.lat ?? p.latitude); lng = Number(p.lng ?? p.lon ?? p.longitude); }
    if (validLat(lat) && validLng(lng)) out.push([lat, lng]);
  }
  return out;
}

/** Split a track wherever two consecutive points are further apart than GAP_M. */
function splitOnGaps(points, gapM = GAP_M) {
  const segments = [];
  let cur = [];
  for (const p of points) {
    if (cur.length && haversineM(cur[cur.length - 1], p) > gapM) {
      segments.push(cur);
      cur = [];
    }
    cur.push(p);
  }
  if (cur.length) segments.push(cur);
  return segments;
}

/** Keep at most ~`max` points per segment (always the first and last). */
function simplify(points, max = MAX_PREVIEW_POINTS) {
  if (points.length <= max) return points;
  const stride = Math.ceil(points.length / max);
  const out = points.filter((_, i) => i % stride === 0);
  if (out[out.length - 1] !== points[points.length - 1]) out.push(points[points.length - 1]);
  return out;
}

const round5 = (p) => [Math.round(p[0] * 1e5) / 1e5, Math.round(p[1] * 1e5) / 1e5]; // ~1 m

/**
 * @param {unknown} route            stored track
 * @param {{hideEndpoints?: boolean, radiusM?: number, maxPoints?: number}} [opts]
 * @returns {{ segments: number[][][], available: boolean, hidden: boolean, fullyHidden: boolean }}
 *   available   — the activity has a usable track at all
 *   hidden      — some part was removed for privacy
 *   fullyHidden — a track existed but nothing is left to show
 */
function sanitizeRoute(route, { hideEndpoints = true, radiusM = DEFAULT_RADIUS_M, maxPoints = MAX_PREVIEW_POINTS } = {}) {
  const points = parseRoute(route);
  if (points.length < 2) return { segments: [], available: false, hidden: false, fullyHidden: false };

  /** @type {(p: number[]) => boolean} */
  let keep = () => true;
  let hidden = false;
  if (hideEndpoints) {
    const start = points[0];
    const end = points[points.length - 1];
    keep = (p) => haversineM(p, start) > radiusM && haversineM(p, end) > radiusM;
    hidden = points.some((p) => !keep(p));
  }

  // Split in the ORIGINAL order so a removed stretch breaks the line.
  const pieces = [];
  let cur = [];
  for (const p of points) {
    if (keep(p)) cur.push(p);
    else if (cur.length) { pieces.push(cur); cur = []; }
  }
  if (cur.length) pieces.push(cur);

  const segments = pieces
    .flatMap((s) => splitOnGaps(s))
    .filter((s) => s.length >= 2)
    .map((s) => simplify(s, maxPoints).map(round5));

  return { segments, available: true, hidden, fullyHidden: segments.length === 0 };
}

/** Bounding box [minLat, minLng, maxLat, maxLng] of segments, or null. */
function boundsOf(segments) {
  let minLat = 90; let minLng = 180; let maxLat = -90; let maxLng = -180; let any = false;
  for (const s of segments) {
    for (const [lat, lng] of s) {
      any = true;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
    }
  }
  return any ? [minLat, minLng, maxLat, maxLng] : null;
}

module.exports = { parseRoute, sanitizeRoute, splitOnGaps, boundsOf, haversineM, DEFAULT_RADIUS_M, GAP_M };
