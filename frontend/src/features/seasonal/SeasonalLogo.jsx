import { useSeasonalAppearance } from './useSeasonalAppearance.js';
import { LazyLogoAccessory } from './lazyArt.jsx';
import './seasonal.css';

const LOGO_SRC = '/pwa-192x192.png';

/**
 * The existing VITALIS logo, plus (only when a season is active) a small decorative accessory.
 * With no season it renders EXACTLY what the call site rendered before, so nothing shifts.
 *
 *  - `markClassName`: the call site had a wrapper <span> around the <img> (sidebars). That span is
 *    kept, and only gains position/overflow rules while decorated.
 *  - otherwise the call site had a bare <img className=...>; a zero-size-impact wrapper is added only
 *    while decorated.
 *
 * The accessory is aria-hidden and pointer-events:none, so labels and the logo's own link/click
 * behaviour are untouched.
 */
export default function SeasonalLogo({ className = undefined, markClassName = undefined, alt = '', src = LOGO_SRC }) {
  const { activeEvent, placeAllowed, motionAllowed } = useSeasonalAppearance();
  const season = placeAllowed('logo') ? activeEvent : null;
  const img = <img src={src} alt={alt} className={className} />;

  if (markClassName) {
    return (
      <span className={markClassName} data-seasonal={season?.id} data-motion={season && motionAllowed ? 'on' : undefined}>
        {img}
        {season && <LazyLogoAccessory id={season.id} />}
      </span>
    );
  }
  if (!season) return img;
  return (
    <span className="vsl" data-seasonal={season.id} data-motion={motionAllowed ? 'on' : undefined}>
      {img}
      <LazyLogoAccessory id={season.id} />
    </span>
  );
}
