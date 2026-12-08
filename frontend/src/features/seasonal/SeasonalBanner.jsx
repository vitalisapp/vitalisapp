import { useEffect, useMemo, useState } from 'react';
import { useSeasonalAppearance } from './useSeasonalAppearance.js';
import { LazySceneArt } from './lazyArt.jsx';
import { formatGreeting } from '../../lib/seasonal/resolver.js';
import { safeGet, safeSet } from '../../lib/storage.js';
import './seasonal.css';

// Particle layouts are computed once (deterministic, no per-frame JS): CSS animates transform/opacity only.
const rand = (i, salt) => ((Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453) % 1 + 1) % 1;
const make = (n, salt) => Array.from({ length: n }, (_, i) => ({
  left: Math.round(rand(i, salt) * 96),
  delay: (rand(i, salt + 1) * 6).toFixed(2),
  dur: (5 + rand(i, salt + 2) * 5).toFixed(2),
  size: Math.round(4 + rand(i, salt + 3) * 5),
  hue: Math.floor(rand(i, salt + 4) * 4),
}));
const COUNTS = { snow: 14, hearts: 7, confetti: 22, bats: 3 };

const dayKey = () => new Date().toISOString().slice(0, 10);

/** Brief, contained motion for the banner only. Renders nothing for effects without motion. */
function BannerEffects({ effect, onDone }) {
  const bits = useMemo(() => make(COUNTS[effect] || 0, effect.length), [effect]);
  useEffect(() => {
    if (effect !== 'confetti') return undefined;
    const t = setTimeout(onDone, 4500); // confetti is a short celebration, not a permanent loop
    return () => clearTimeout(t);
  }, [effect, onDone]);
  if (!bits.length) return null;
  return (
    <span className={`vsb-fx vsb-fx--${effect}`} aria-hidden="true">
      {bits.map((b, i) => (
        <i key={i} data-h={b.hue} style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, '--s': `${b.size}px` }} />
      ))}
    </span>
  );
}

/**
 * Slim seasonal greeting strip for the member dashboard. Static unless motion is allowed
 * (animations preference on, no reduced-motion, tab visible, not a performance route).
 * Renders nothing when no season is active, in admin workspaces, or on performance routes.
 */
export default function SeasonalBanner() {
  const { activeEvent, placeAllowed, motionAllowed, now } = useSeasonalAppearance();
  const [confettiDone, setConfettiDone] = useState(() => safeGet(`vitalis_seasonal_confetti:${dayKey()}`, null) === '1');
  const greeting = useMemo(() => formatGreeting(activeEvent?.greeting, now), [activeEvent, now]);
  if (!activeEvent || !greeting || !placeAllowed('banner')) return null;

  const showFx = motionAllowed && !(activeEvent.effect === 'confetti' && confettiDone);
  const finishConfetti = () => { safeSet(`vitalis_seasonal_confetti:${dayKey()}`, '1'); setConfettiDone(true); };

  return (
    <section className="vsb" data-seasonal={activeEvent.id} data-motion={showFx ? 'on' : undefined} aria-label={`${activeEvent.name} greeting`}>
      {showFx && <BannerEffects effect={activeEvent.effect} onDone={finishConfetti} />}
      <div className="vsb-copy">
        <p className="vsb-title">{greeting.title}</p>
        <p className="vsb-text">{greeting.text}</p>
      </div>
      <LazySceneArt id={activeEvent.id} />
    </section>
  );
}
