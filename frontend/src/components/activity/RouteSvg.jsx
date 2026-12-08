import { useMemo } from 'react';

// Draws sanitized route segments (arrays of [lat, lng]) as an inline SVG.
// Pure presentation: it never invents points, and shows a neutral message when
// there is nothing to draw. Equirectangular with cos(lat) so the shape is true.
export const ROUTE_COLOR = '#FF4A1C'; // red-orange: stands out from the neutral background

const W = 400;
const H = 300;
const PAD = 28;

function project(segments) {
  const pts = segments.flat();
  if (!pts.length) return [];
  const lats = pts.map((p) => p[0]);
  const lngs = pts.map((p) => p[1]);
  const minLat = Math.min(...lats); const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs); const maxLng = Math.max(...lngs);
  const k = Math.cos(((minLat + maxLat) / 2) * Math.PI / 180) || 1;
  const spanX = Math.max((maxLng - minLng) * k, 1e-7);
  const spanY = Math.max(maxLat - minLat, 1e-7);
  const scale = Math.min((W - PAD * 2) / spanX, (H - PAD * 2) / spanY);
  const ox = PAD + ((W - PAD * 2) - spanX * scale) / 2;
  const oy = PAD + ((H - PAD * 2) - spanY * scale) / 2;
  return segments.map((seg) => seg.map(([lat, lng]) => [ox + (lng - minLng) * k * scale, oy + (maxLat - lat) * scale]));
}

export default function RouteSvg({ segments = [], reason = null, className = '', label = 'Route map' }) {
  const projected = useMemo(() => project(Array.isArray(segments) ? segments : []), [segments]);
  const empty = projected.length === 0;
  const message = reason === 'privacy' ? 'Route hidden to protect location' : 'No GPS route recorded';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={empty ? message : label} preserveAspectRatio="xMidYMid meet">
      <rect width={W} height={H} fill="#23252a" />
      <g stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1">
        {Array.from({ length: 7 }, (_, i) => <line key={`v${i}`} x1={(i + 1) * 50} y1="0" x2={(i + 1) * 50} y2={H} />)}
        {Array.from({ length: 5 }, (_, i) => <line key={`h${i}`} x1="0" y1={(i + 1) * 50} x2={W} y2={(i + 1) * 50} />)}
      </g>
      {empty ? (
        <text x={W / 2} y={H / 2} textAnchor="middle" fontSize="13" fill="#8b8d93">{message}</text>
      ) : (
        <g fill="none" stroke={ROUTE_COLOR} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          {projected.map((seg, i) => (
            <polyline key={i} points={seg.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} />
          ))}
        </g>
      )}
    </svg>
  );
}
