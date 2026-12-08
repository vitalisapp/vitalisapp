// Seasonal artwork: original, lightweight inline SVG (no emoji, no raster files, no dependencies).
// Trusted, application-owned markup only; nothing here ever renders user-provided SVG/HTML.
//
// Two kinds of art per event:
//   LogoAccessory  drawn on a 100x100 box that overlays the logo; shapes may overhang the box
//                  (a hat sits ON TOP of the logo). Static; at most one slow CSS motion (sun rays).
//   SceneArt       a small flat illustration for the dashboard banner (viewBox 200x56).
// To add an event: add its entry in lib/seasonal/registry.js and one entry in each map below.

const SPARKLE = (cx, cy, r) => `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`;
const HEART = (cx, cy, s) =>
  `M${cx} ${cy + 5 * s}C${cx - 11 * s} ${cy - 2 * s} ${cx - 6 * s} ${cy - 10 * s} ${cx} ${cy - 4 * s}C${cx + 6 * s} ${cy - 10 * s} ${cx + 11 * s} ${cy - 2 * s} ${cx} ${cy + 5 * s}Z`;
const RAYS = (cx, cy, r1, r2, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n;
    return `M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)}L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}`;
  }).join('');

/* ───────────── Logo accessories (100x100 overlay on the logo) ───────────── */
const LOGO = {
  christmas: (
    <>
      <path d="M16 18C20-14 58-26 78-8C88 1 88 8 84 18Z" fill="#d23a34" />
      <path d="M16 18C30 6 52 4 84 18Z" fill="#b92d28" opacity=".55" />
      <rect x="10" y="12" width="78" height="15" rx="7.5" fill="#fbfbf8" stroke="#e3e3dc" strokeWidth="1" />
      <circle cx="82" cy="-9" r="8.5" fill="#fbfbf8" stroke="#e3e3dc" strokeWidth="1" />
    </>
  ),
  new_year: (
    <>
      <path d={SPARKLE(90, 8, 13)} fill="#f4c430" />
      <path d={SPARKLE(8, 20, 8)} fill="#f8d868" />
      <path d={SPARKLE(94, 62, 7)} fill="#f8d868" />
      <path d={SPARKLE(12, 94, 6)} fill="#f4c430" />
      <circle cx="70" cy="-4" r="2.4" fill="#f4c430" />
      <circle cx="104" cy="34" r="2" fill="#f8d868" />
    </>
  ),
  valentines: (
    <>
      <path d={HEART(88, 10, 1.9)} fill="#e5566f" />
      <path d={HEART(104, 40, 1)} fill="#f19aac" />
      <path d={HEART(6, 92, 1.2)} fill="#f19aac" />
    </>
  ),
  summer: (
    <>
      <g className="vsl-spin" style={{ transformOrigin: '86px 12px' }}>
        <path d={RAYS(86, 12, 15, 24, 8)} stroke="#ffb02e" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      </g>
      <circle cx="86" cy="12" r="11" fill="#ffc43d" stroke="#ffb02e" strokeWidth="2" />
    </>
  ),
  independence_day: (
    // A small ribbon, not the flag itself: blue and red tails with a golden sun knot.
    <>
      <path d="M12 6L-2 36L10 31L16 44L28 12Z" fill="#0038a8" />
      <path d="M28 12L16 44L22 35L36 40L40 6Z" fill="#ce1126" />
      <circle cx="26" cy="9" r="9" fill="#fcd116" />
      <path d={RAYS(26, 9, 11, 14.5, 8)} stroke="#fcd116" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <circle cx="26" cy="9" r="3.6" fill="#f2b705" />
    </>
  ),
  halloween: (
    <>
      <path d="M26 16L56-24L72 16Z" fill="#3a2a5c" />
      <ellipse cx="50" cy="16" rx="32" ry="7" fill="#2b1f46" />
      <path d="M33 5L65 5L67 14L31 14Z" fill="#f08a24" />
      <rect x="45" y="6" width="9" height="7" rx="1.5" fill="none" stroke="#fbd38d" strokeWidth="1.8" />
      <ellipse cx="88" cy="90" rx="12" ry="10" fill="#f08a24" />
      <path d="M88 80C84 84 84 96 88 100M80 82C77 86 77 94 80 98M96 82C99 86 99 94 96 98" stroke="#d26f0e" strokeWidth="1.6" fill="none" />
      <path d="M86 80L86 74L91 74L90 80Z" fill="#4f8a2a" />
    </>
  ),
};

/* ───────────── Banner scenes (200x56) ───────────── */
const SCENE = {
  christmas: (
    <>
      {[[140, 8], [172, 14], [188, 6]].map(([x, y]) => (
        <path key={x} d={`M${x - 4} ${y}H${x + 4}M${x} ${y - 4}V${y + 4}M${x - 3} ${y - 3}L${x + 3} ${y + 3}M${x + 3} ${y - 3}L${x - 3} ${y + 3}`} stroke="#a9c8e8" strokeWidth="1.4" strokeLinecap="round" />
      ))}
      {[[150, 1], [176, 0.78]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} ${54}) scale(${s})`}>
          <rect x="-3" y="-8" width="6" height="8" fill="#7a5230" />
          <path d="M0-48L-16-24H-8L-20-8H20L8-24H16Z" fill="#2f7d4f" />
          <circle cx="-6" cy="-14" r="2" fill="#e5566f" /><circle cx="7" cy="-26" r="2" fill="#f4c430" />
        </g>
      ))}
    </>
  ),
  new_year: (
    <>
      {[[146, 24, 15, '#f4c430'], [182, 32, 11, '#f08aa5']].map(([cx, cy, r, c]) => (
        <g key={cx}>
          <path d={RAYS(cx, cy, r * 0.45, r, 10)} stroke={c} strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx={cx} cy={cy} r="2" fill={c} />
        </g>
      ))}
      <path d={SPARKLE(120, 14, 5)} fill="#f4c430" /><path d={SPARKLE(166, 10, 4)} fill="#f8d868" />
    </>
  ),
  valentines: (
    <>
      <path d={HEART(140, 30, 2.4)} fill="#e5566f" />
      <path d={HEART(168, 18, 1.6)} fill="#f19aac" />
      <path d={HEART(186, 36, 1.9)} fill="#e5566f" opacity=".85" />
    </>
  ),
  summer: (
    <>
      <path d={RAYS(180, 20, 15, 22, 10)} stroke="#ffb02e" strokeWidth="3" strokeLinecap="round" fill="none" className="vsl-spin" style={{ transformOrigin: '180px 20px' }} />
      <circle cx="180" cy="20" r="11" fill="#ffc43d" />
      <path d="M142 55C130 42 134 26 154 16C158 32 154 46 142 55Z" fill="#3f9b5a" />
      <path d="M142 55C128 52 114 44 108 30C126 28 138 38 142 55Z" fill="#58b36f" />
      <path d="M142 55C146 42 150 30 154 16M142 55C130 46 120 38 108 30" stroke="#fff" strokeOpacity=".45" strokeWidth="1" fill="none" />
    </>
  ),
  independence_day: (
    <>
      <circle cx="170" cy="28" r="12" fill="#fcd116" />
      <path d={RAYS(170, 28, 15, 23, 8)} stroke="#fcd116" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M112 40Q128 30 144 40T176 44V52Q160 48 144 52T112 52Z" fill="#0038a8" />
      <path d="M112 34Q128 24 144 34T176 38V44Q160 40 144 44T112 44Z" fill="#ce1126" opacity=".92" />
    </>
  ),
  halloween: (
    <>
      <circle cx="176" cy="16" r="9" fill="#f6efd0" />
      <ellipse cx="148" cy="44" rx="15" ry="11.5" fill="#f08a24" />
      <path d="M148 33C142 38 142 50 148 55M138 35C134 40 134 48 138 53M158 35C162 40 162 48 158 53" stroke="#d26f0e" strokeWidth="1.8" fill="none" />
      <path d="M146 33L146 26L152 26L151 33Z" fill="#4f8a2a" />
      <path d="M114 14c4-4 8-4 11 0c3-4 7-4 11 0c-3 1-5 3-6 6c-2-2-6-2-10 0c-1-3-3-5-6-6Z" fill="#33284f" />
      <path d="M160 6c3-3 6-3 8 0c2-3 5-3 8 0c-2 1-4 2-4 4c-2-1-4-1-7 0c0-2-2-3-5-4Z" fill="#33284f" opacity=".85" />
    </>
  ),
};

const svgProps = { 'aria-hidden': true, focusable: 'false' };

/** Accessory overlay for the logo. Fills its (positioned) parent; never intercepts input. */
export function LogoAccessory({ id }) {
  const art = LOGO[id];
  if (!art) return null;
  return (
    <svg {...svgProps} className="vsl-art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" overflow="visible">
      {art}
    </svg>
  );
}

/** Small illustration for the dashboard banner. */
export function SceneArt({ id }) {
  const art = SCENE[id];
  if (!art) return null;
  return (
    <svg {...svgProps} className="vsb-art" viewBox="0 0 200 56" preserveAspectRatio="xMaxYMid meet">
      {art}
    </svg>
  );
}

/** A real logo with its accessory, for Settings previews (independent of the active experience). */
export function LogoPreview({ id, size = 44 }) {
  return (
    <span className="vsl-preview" style={{ width: size, height: size }} aria-hidden="true">
      <img src="/pwa-192x192.png" alt="" width={size} height={size} draggable="false" />
      <LogoAccessory id={id} />
    </span>
  );
}

export default LogoAccessory;
