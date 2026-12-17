import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { MOBILE_MAIN_NAV, MOBILE_MORE_NAV, ACTIVE_NAV_KEY } from '../constants/nav.js';
import { safeSet } from '../lib/storage.js';
import { EMPTY_ACTIVITY_FORM, validateActivityForm } from '../lib/activityForm.js';

const DEFAULT_ITEMS = MOBILE_MAIN_NAV;

function normalize(items) {
  if (!items || !items.length) return DEFAULT_ITEMS;
  return items.slice(0, 4).map((it, idx) => ({
    key: it.key || it.label || it.name || `nav-${idx}`,
    label: it.label || it.name || '',
    shortLabel: it.shortLabel || '',
    icon: it.icon,
    path: it.path,
  }));
}

// Unified bottom nav — replaces MobileNav + MobileBottomNav
// Main bar: Dashboard / Progress / Workout / Plans (always).
// Plus (+) sheet: MealTracker / Jogging / Community / Messenger
// (+ Manual Log entry when a log handler is provided).
// `variant` / `items` props are kept for backward compat but no longer change the menu.
// All handler/item props are optional — pages pass only what they need.
const BottomNav = ({
  items = DEFAULT_ITEMS,
  onCenterAction = null,
  onLogActivity = null,
  onFeedback = null,
  onManualLog = null,
  ..._legacy
}) => {
  void _legacy;
  const navigate = useNavigate();
  const location = useLocation();
  const NAV_ITEMS = normalize(items?.length ? items : DEFAULT_ITEMS);
  const MORE_ITEMS = MOBILE_MORE_NAV;
  const externalLog = onCenterAction || onLogActivity;

  const [menuOpen, setMenuOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const [formData, setFormData] = useState(EMPTY_ACTIVITY_FORM);
  const [formError, setFormError] = useState('');
  const [fanGap, setFanGap] = useState(() =>
    typeof window !== 'undefined' && window.innerHeight < 700 ? 56 : 60
  );

  useEffect(() => {
    const onResize = () => setFanGap(window.innerHeight < 700 ? 56 : 60);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    safeSet(ACTIVE_NAV_KEY, location.pathname);
  }, [location.pathname]);

  // NOTE: menu closes in handleNavClick + overlay/Escape handlers — no pathname effect needed.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onScroll = () => setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [menuOpen]);

  const handleNavClick = (path) => {
    safeSet(ACTIVE_NAV_KEY, path);
    setMenuOpen(false);
    navigate(path);
  };

  const isActivePath = (path) => {
    if (location.pathname === path) return true;
    // Highlight parent for nested views (e.g. /community/messages) and
    // query views (pathname match covers ?planId=). Root only exact.
    if (path !== '/dashboard' && location.pathname.startsWith(path + '/')) return true;
    if (path === '/dashboard' && location.pathname === '/dashboard') return true;
    return false;
  };

  const NavButton = ({ item = undefined, isActive = undefined }) => (
    <button
      onClick={() => handleNavClick(item.path)}
      aria-label={item.label}
      title={item.label}
      aria-current={isActive ? 'page' : undefined}
      className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 h-14 transition-colors duration-150 ${
        isActive ? 'text-[var(--accent)]' : 'text-[var(--nav-fg-muted)] hover:text-[var(--nav-fg)]'
      }`}
    >
      <span className={`flex items-center justify-center h-7 w-12 rounded-full transition-colors duration-150 ${isActive ? 'bg-[var(--accent-bg)]' : ''}`}>
        <Icon name={item.icon} className="text-[length:var(--fs-20)]" fill={isActive ? 1 : 0} />
      </span>
      <span className="text-[length:var(--fs-10)] font-bold capitalize truncate max-w-full">{item.shortLabel || item.label}</span>
    </button>
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    const { error, values } = validateActivityForm(formData);
    if (error) {
      setFormError(error);
      return;
    }
    const clean = {
      ...values,
      steps: values.steps === '' ? '' : values.steps,
      minutes: values.minutes === '' ? '' : values.minutes,
    };
    try {
      if (typeof externalLog === 'function') externalLog(clean);
    } catch {
      setFormError('Could not save. Try again.');
      return;
    }
    setLogOpen(false);
    setMenuOpen(false);
    setFormData(EMPTY_ACTIVITY_FORM);
  };

  const goMore = (path) => {
    setMenuOpen(false);
    navigate(path);
  };
  const openManualLog = () => {
    if (typeof onManualLog === 'function') {
      setMenuOpen(false);
      setLogOpen(false);
      onManualLog();
      return;
    }
    setMenuOpen(false);
    setLogOpen(true);
  };

  // MyFitnessPal-style straight fan: actions stack vertically above the + button.
  // First item sits nearest the button, rest climb upward.
  // Capped to 60dvh so small phones with keyboard open never overflow.
  const FAN_ITEMS = [
    ...MORE_ITEMS.map((item) => ({
      key: item.key,
      label: item.label,
      shortLabel: item.shortLabel,
      icon: item.icon,
      active: isActivePath(item.path),
      primary: false,
      onPress: () => goMore(item.path),
    })),
    {
      key: 'quicklog',
      label: 'Quick Log',
      icon: 'edit_note',
      active: false,
      primary: true,
      onPress: openManualLog,
    },
  ];
  const FAN_GAP = fanGap;
  // Arc above the centre + button: items fan out left → right.
  const FAN_RADIUS = FAN_GAP * 2;
  const fanPos = (idx) => {
    const n = FAN_ITEMS.length;
    const deg = n > 1 ? 160 - (140 * idx) / (n - 1) : 90;
    const rad = (deg * Math.PI) / 180;
    return { x: Math.round(Math.cos(rad) * FAN_RADIUS), y: Math.round(-Math.sin(rad) * FAN_RADIUS) - 30 };
  };

  const handlePlusClick = (e) => {
    e.stopPropagation();
    if (menuOpen) {
      setMenuOpen(false);
    } else {
      setLogOpen(false);
      setMenuOpen(true);
      setPulseKey((k) => k + 1); // retrigger the opening ping ring
    }
  };

  return (
    <>
      <nav
        className={`md:hidden fixed inset-x-0 bottom-0 ${menuOpen ? 'z-50' : 'z-30'}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div
          className="relative bg-[var(--nav-bg)] border-t border-[var(--border-light)]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="relative mx-auto flex items-center w-full max-w-[520px] px-1">
            <div className="flex flex-1 min-w-0 items-center">
              {NAV_ITEMS.slice(0, 2).map((item) => (
                <NavButton key={item.key} item={item} isActive={isActivePath(item.path)} />
              ))}
            </div>

            {/* Center + slot — gooey plus reveal */}
            <div className="relative shrink-0 w-[72px] h-14 flex justify-center">
              <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
                <defs>
                  <filter id="bn-goo" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
                    <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
                  </filter>
                </defs>
              </svg>

              {/* Goo layer: liquid blobs that stretch out of the + button */}
              <div
                className="absolute pointer-events-none"
                style={{ left: 'calc(50% - 170px)', top: -230, width: 340, height: 280, filter: 'url(#bn-goo)', zIndex: 1 }}
                aria-hidden="true"
              >
                <span
                  className="absolute rounded-full bg-[var(--accent)]"
                  style={{ left: 170, top: 239, width: 50, height: 50, transform: 'translate(-50%, -50%)' }}
                />
                {FAN_ITEMS.map((item, idx) => {
                  const { x, y } = fanPos(idx);
                  const d = menuOpen ? idx * 55 : (FAN_ITEMS.length - 1 - idx) * 40;
                  return (
                    <span
                      key={item.key}
                      className={`bn-goo-blob bn-motion absolute rounded-full bg-[var(--accent)]${menuOpen ? ' is-open' : ''}`}
                      style={{ left: 170, top: 230, width: 52, height: 52, '--x': `${x}px`, '--y': `${y}px`, '--d': `${d}ms` }}
                    />
                  );
                })}
              </div>

              {/* Crisp icons + labels pop in on top of the blobs */}
              <div className="absolute left-1/2 top-0 w-0 h-0" style={{ zIndex: 2 }}>
                {FAN_ITEMS.map((item, idx) => {
                  const { x, y } = fanPos(idx);
                  const d = menuOpen ? idx * 55 + 90 : (FAN_ITEMS.length - 1 - idx) * 40;
                  return (
                    <div
                      key={item.key}
                      className={`bn-fan-item bn-motion absolute left-0 top-0 flex flex-col items-center gap-1.5${menuOpen ? ' is-open pointer-events-auto' : ' pointer-events-none'}`}
                      style={{ '--x': `${x}px`, '--y': `${y}px`, '--d': `${d}ms` }}
                      aria-hidden={!menuOpen}
                    >
                      <button
                        onClick={item.onPress}
                        aria-label={item.label}
                        title={item.label}
                        tabIndex={menuOpen ? 0 : -1}
                        className={`w-[52px] h-[52px] rounded-full flex items-center justify-center text-[var(--text-inverse)] transition-transform duration-200 hover:scale-110 active:scale-95 ${
                          item.active ? 'ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--accent)]' : ''
                        }`}
                      >
                        <span className="material-symbols-outlined text-[length:var(--fs-22)]">{item.icon}</span>
                      </button>
                      <span className="bn-fan-label bn-motion px-2 py-0.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-light)] text-[length:var(--fs-10)] font-bold text-[var(--text-primary)] whitespace-nowrap shadow-sm">
                        {item.shortLabel || item.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handlePlusClick}
                aria-label={menuOpen ? 'Close menu' : 'More actions'}
                aria-expanded={menuOpen}
                className={`bn-plus bn-motion absolute -top-5 w-[58px] h-[58px] rounded-full bg-[var(--accent)] text-[var(--text-inverse)] flex items-center justify-center border-4 cursor-pointer touch-manipulation select-none shadow-lg shadow-[var(--accent)]/30 ${menuOpen ? 'is-open border-[var(--accent)]' : 'border-[var(--nav-bg)]'}`}
                style={{ zIndex: 3 }}
              >
                <span className="material-symbols-outlined text-[length:var(--fs-24)] font-bold select-none pointer-events-none">
                  add
                </span>
                {menuOpen && (
                  <span
                    key={pulseKey}
                    className="bn-ping absolute inset-[-4px] rounded-full border-2 border-[var(--accent)] pointer-events-none"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>

            <div className="flex flex-1 min-w-0 items-center">
              {NAV_ITEMS.slice(2).map((item) => (
                <NavButton key={item.key} item={item} isActive={isActivePath(item.path)} />
              ))}
              {onFeedback && (
                <button
                  onClick={onFeedback}
                  aria-label="Feedback"
                  className="flex items-center justify-center text-[var(--nav-fg-muted)] hover:text-[var(--nav-fg)] min-h-[44px] min-w-[44px]"
                >
                  <Icon name="rate_review" className="text-[length:var(--fs-18)]" />
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {menuOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden bg-black/50 backdrop-blur-[2px] animate-[fadeIn_0.2s_ease] cursor-pointer"
          onClick={() => setMenuOpen(false)}
          role="button"
          aria-label="Close menu"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Escape' || e.key === 'Enter') setMenuOpen(false);
          }}
        />
      )}

      <style>{` @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } @keyframes fanPing { from { opacity: 0.8; transform: scale(0.7); } to { opacity: 0; transform: scale(1.9); } } `}</style>

      {logOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm md:hidden overflow-y-auto"
          onClick={() => setLogOpen(false)}
        >
          <div
            className="glass-panel border border-[var(--border-light)] w-full max-w-[360px] rounded-[16px] p-5 my-auto max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="text-[length:var(--fs-15)] font-bold text-[var(--text-primary)]">Log Activity</h3>
                <p className="text-[length:var(--fs-10)] tracking-widest uppercase text-[var(--text-muted)]">
                  Manual entry
                </p>
              </div>
              <button
                onClick={() => setLogOpen(false)}
                aria-label="Close log form"
                className="w-11 h-11 rounded-full bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-muted)] shrink-0"
              >
                <span className="material-symbols-outlined text-[length:var(--fs-18)]">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              {formError && (
                <p
                  role="alert"
                  className="text-[length:var(--fs-11)] font-bold text-[var(--error)] bg-[var(--error-bg)] border border-[var(--error)]/20 rounded-lg p-2"
                >
                  {formError}
                </p>
              )}
              <div>
                <label
                  htmlFor="bn-calories"
                  className="text-[length:var(--fs-10)] font-bold uppercase tracking-widest text-[var(--text-muted)]"
                >
                  Calories
                </label>
                <input
                  id="bn-calories"
                  type="number"
                  required
                  min="1"
                  max="20000"
                  step="1"
                  placeholder="e.g. 500"
                  value={formData.calories}
                  onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
                  className="mt-1 w-full h-11 rounded-[12px] bg-[var(--input-bg)] border border-[var(--input-border)] px-3 text-[length:var(--fs-14)] text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="bn-steps"
                    className="text-[length:var(--fs-10)] font-bold uppercase tracking-widest text-[var(--text-muted)]"
                  >
                    Steps
                  </label>
                  <input
                    id="bn-steps"
                    type="number"
                    min="0"
                    max="200000"
                    step="1"
                    placeholder="10000"
                    value={formData.steps}
                    onChange={(e) => setFormData({ ...formData, steps: e.target.value })}
                    className="mt-1 w-full h-11 rounded-[12px] bg-[var(--input-bg)] border border-[var(--input-border)] px-3 text-[length:var(--fs-14)] outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bn-minutes"
                    className="text-[length:var(--fs-10)] font-bold uppercase tracking-widest text-[var(--text-muted)]"
                  >
                    Minutes
                  </label>
                  <input
                    id="bn-minutes"
                    type="number"
                    min="0"
                    max="1440"
                    step="1"
                    placeholder="45"
                    value={formData.minutes}
                    onChange={(e) => setFormData({ ...formData, minutes: e.target.value })}
                    className="mt-1 w-full h-11 rounded-[12px] bg-[var(--input-bg)] border border-[var(--input-border)] px-3 text-[length:var(--fs-14)] outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-[12px] bg-[var(--accent)] text-[var(--text-inverse)] font-bold text-[length:var(--fs-13)] flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[length:var(--fs-18)]">check</span> Save
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default BottomNav;
