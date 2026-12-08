// shareImage.js — deterministic PNG of a shared run (no AI, no external services, no map tiles).
//
// Input is ONLY the privacy-sanitized payload from activityShare.service.buildPayload(), so a
// protected start/end can never appear in the picture. If the route is hidden or missing the
// card says so on a neutral background — it never draws a placeholder path.
//
// Formats are centralised here; add an entry to support another size.
const sharp = require('sharp');

const FORMATS = {
  og: { width: 1200, height: 630 }, // link previews
  portrait: { width: 1080, height: 1350 }, // 4:5 download / story
};

const ROUTE_COLOR = '#FF4A1C'; // red-orange: distinct from the neutral background
const ACCENT = '#43C85F'; // VITALIS green (wordmark only)
const FONT = "Inter, 'Helvetica Neue', Arial, 'DejaVu Sans', sans-serif";

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function fmtDuration(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${r}s`;
  return `${r}s`;
}

function fmtDate(iso) {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/** Fit segments into the box with padding; equirectangular with cos(lat) so shape stays true. */
function projectSegments(segments, box, pad) {
  const pts = segments.flat();
  if (!pts.length) return [];
  const lats = pts.map((p) => p[0]);
  const lngs = pts.map((p) => p[1]);
  const minLat = Math.min(...lats); const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs); const maxLng = Math.max(...lngs);
  const k = Math.cos(((minLat + maxLat) / 2) * Math.PI / 180) || 1;
  const spanX = Math.max((maxLng - minLng) * k, 1e-7);
  const spanY = Math.max(maxLat - minLat, 1e-7);
  const w = box.w - pad * 2;
  const h = box.h - pad * 2;
  const scale = Math.min(w / spanX, h / spanY);
  const ox = box.x + pad + (w - spanX * scale) / 2;
  const oy = box.y + pad + (h - spanY * scale) / 2;
  return segments.map((seg) => seg.map(([lat, lng]) => [
    ox + (lng - minLng) * k * scale,
    oy + (maxLat - lat) * scale,
  ]));
}

function buildSvg(payload, format) {
  const { width: W, height: H } = FORMATS[format] || FORMATS.og;
  const portrait = H > W;
  const mapBox = portrait ? { x: 0, y: 0, w: W, h: Math.round(H * 0.58) } : { x: 0, y: 0, w: Math.round(W * 0.56), h: H };
  const pad = Math.round(Math.min(mapBox.w, mapBox.h) * 0.12);
  const projected = projectSegments(payload.route_segments || [], mapBox, pad);

  const grid = [];
  for (let x = 0; x <= mapBox.w; x += 60) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${mapBox.h}"/>`);
  for (let y = 0; y <= mapBox.h; y += 60) grid.push(`<line x1="0" y1="${y}" x2="${mapBox.w}" y2="${y}"/>`);

  const paths = projected
    .map((seg) => `<polyline points="${seg.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}"/>`)
    .join('');

  const noRoute = projected.length === 0;
  const noRouteText = payload.route_unavailable_reason === 'privacy'
    ? 'Route hidden to protect location'
    : 'No GPS route recorded';

  const stat = (label, value, x, y, big) => `
    <text x="${x}" y="${y}" font-size="${big ? 26 : 22}" fill="#9a9aa0">${esc(label)}</text>
    <text x="${x}" y="${y + (big ? 64 : 52)}" font-size="${big ? 64 : 50}" font-weight="700" fill="#ffffff">${esc(value)}</text>`;

  const sx = portrait ? 80 : mapBox.w + 56;
  const sy = portrait ? mapBox.h + 70 : 140;
  const colGap = portrait ? 440 : 0;
  const rowGap = portrait ? 130 : 104;
  const stats = [
    stat('Distance', `${Number(payload.distance_km || 0).toFixed(2)} km`, sx, sy, true),
    stat('Time', fmtDuration(payload.duration_s), portrait ? sx + colGap : sx, portrait ? sy : sy + rowGap, false),
    stat('Avg pace', payload.pace ? `${payload.pace} /km` : '–', sx, sy + (portrait ? rowGap : rowGap * 2), false),
    payload.calories != null
      ? stat(payload.calories_source === 'measured' ? 'Calories' : 'Calories (est.)', `${payload.calories} kcal`, portrait ? sx + colGap : sx, sy + (portrait ? rowGap : rowGap * 3), false)
      : '',
  ].join('');

  const titleX = portrait ? 80 : mapBox.w + 56;
  const titleY = portrait ? H - 130 : 70;
  const dateText = fmtDate(payload.created_at);
  const footerY = H - 40;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${esc(FONT)}">
  <rect width="${W}" height="${H}" fill="#16171a"/>
  <rect x="${mapBox.x}" y="${mapBox.y}" width="${mapBox.w}" height="${mapBox.h}" fill="#23252a"/>
  <g stroke="#ffffff" stroke-opacity="0.045" stroke-width="2">${grid.join('')}</g>
  ${noRoute
    ? `<text x="${mapBox.w / 2}" y="${mapBox.h / 2}" text-anchor="middle" font-size="30" fill="#8b8d93">${esc(noRouteText)}</text>`
    : `<g fill="none" stroke="${ROUTE_COLOR}" stroke-width="${portrait ? 12 : 9}" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`}
  <text x="${titleX}" y="${titleY}" font-size="${portrait ? 64 : 44}" font-weight="800" fill="#ffffff">${esc(payload.name || 'Run')}</text>
  ${dateText ? `<text x="${titleX}" y="${titleY + 38}" font-size="24" fill="#9a9aa0">${esc(dateText)}</text>` : ''}
  ${stats}
  <text x="${portrait ? 80 : mapBox.w + 56}" y="${footerY}" font-size="36" font-weight="800" fill="${ACCENT}" letter-spacing="2">VITALIS</text>
  ${payload.route_hidden && !noRoute ? `<text x="28" y="${mapBox.h - 26}" font-size="20" fill="#8b8d93">Start and end hidden for privacy</text>` : ''}
</svg>`;
}

/** @returns {Promise<Buffer>} PNG */
async function renderSharePng(payload, format = 'og') {
  const svg = buildSvg(payload, FORMATS[format] ? format : 'og');
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}

module.exports = { FORMATS, renderSharePng, buildSvg, projectSegments };
