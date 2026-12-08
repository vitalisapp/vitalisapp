import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { useToastStore } from '../../stores/toastStore.js';
import { useSeasonalAppearance } from './useSeasonalAppearance.js';
import { LogoPreview } from './art.jsx';
import { SEASONAL_EVENTS, SEASONAL_IDS } from '../../lib/seasonal/registry.js';
import './seasonal.css';

const MODES = [
  { value: 'dynamic', label: 'Dynamic', icon: 'auto_awesome', hint: 'Follows the calendar' },
  { value: 'manual', label: 'Manual', icon: 'tune', hint: 'You choose' },
  { value: 'off', label: 'Off', icon: 'block', hint: 'Original look' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (p) => `${MONTHS[p.month - 1]} ${p.day}`;
/** "Dec 1 – 31", "Jun 12", "Mar 1 – May 31" */
function windowLabel(e) {
  if (e.start.month === e.end.month && e.start.day === e.end.day) return day(e.start);
  return e.start.month === e.end.month ? `${day(e.start)}–${e.end.day}` : `${day(e.start)} – ${day(e.end)}`;
}

/**
 * Settings section for seasonal appearance. Decorative only: it never touches the colour theme.
 * Reuses the Preferences page's section/choice/switch styles; state comes from the one provider.
 */
export default function SeasonalAppearanceSettings() {
  const { prefs, activeEvent, dynamicEvent, scope, saving, saveError, update } = useSeasonalAppearance();
  const addToast = useToastStore((s) => s.addToast);
  const [saved, setSaved] = useState(false);
  const savedTimer = useRef(null);
  useEffect(() => () => clearTimeout(savedTimer.current), []);

  const manual = prefs.mode === 'manual';
  const off = prefs.mode === 'off';

  const apply = async (patch) => {
    clearTimeout(savedTimer.current);
    setSaved(false);
    const res = await update(patch);
    if (res.ok) {
      setSaved(true);
      savedTimer.current = setTimeout(() => setSaved(false), 2200);
    } else {
      addToast(res.error || 'Could not save your seasonal appearance.', 'error');
    }
  };

  const chooseMode = (mode) => {
    if (mode === prefs.mode) return;
    if (mode === 'manual') {
      // Manual needs a pick: restore the last one, else start from what is in season (or Christmas).
      apply({ mode, manualId: prefs.manualId || dynamicEvent?.id || SEASONAL_IDS[0] });
    } else {
      apply({ mode });
    }
  };

  let status;
  if (off) status = { icon: 'block', text: 'Seasonal appearance is off. The original VITALIS look is active.' };
  else if (manual && activeEvent) status = { icon: 'tune', text: `Showing ${activeEvent.name}. It stays until you change it.` };
  else if (activeEvent) status = { icon: 'auto_awesome', text: `Active now: ${activeEvent.name}. Managed automatically by the calendar.` };
  else status = { icon: 'auto_awesome', text: 'No seasonal event is running, so the original VITALIS look is active.' };

  return (
    <section className="pref-section" aria-labelledby="pref-seasonal-title">
      <div className="pref-section-head">
        <span className="pref-section-icon" aria-hidden="true"><Icon name="celebration" /></span>
        <div className="pref-section-copy">
          <h2 id="pref-seasonal-title">Seasonal appearance</h2>
          <p>
            Festive logo accents and greetings for holidays. This is decoration only: your colours and theme stay exactly as they are.
          </p>
        </div>
      </div>

      <div className="pref-section-body">
        <fieldset className="pref-fieldset">
          <legend className="pref-visually-hidden">Seasonal appearance mode</legend>
          <div className="pref-theme-grid">
            {MODES.map((m) => (
              <label key={m.value} className="pref-choice" data-selected={prefs.mode === m.value ? 'true' : 'false'}>
                <input
                  type="radio" name="pref-seasonal-mode" value={m.value} className="pref-choice-input"
                  checked={prefs.mode === m.value} onChange={() => chooseMode(m.value)}
                  aria-label={`${m.label}: ${m.hint}`}
                />
                <span className="pref-choice-card vsa-mode">
                  <span className="pref-theme-label"><Icon name={m.icon} /><span>{m.label}</span></span>
                  <span className="vsa-hint">{m.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className="vsa-status" role="status" aria-live="polite">
          <Icon name={status.icon} />
          <span>{status.text}</span>
        </p>

        <fieldset className="pref-fieldset" disabled={!manual} aria-describedby="vsa-grid-note">
          <legend className="pref-visually-hidden">Choose a seasonal appearance</legend>
          <div className={`pref-theme-grid vsa-grid${manual ? '' : ' is-locked'}`}>
            {SEASONAL_EVENTS.map((e) => {
              const selected = manual ? prefs.manualId === e.id : false;
              const live = !manual && !off && activeEvent?.id === e.id;
              return (
                <label key={e.id} className="pref-choice" data-selected={selected ? 'true' : 'false'}>
                  <input
                    type="radio" name="pref-seasonal-id" value={e.id} className="pref-choice-input"
                    checked={selected} disabled={!manual}
                    onChange={() => apply({ mode: 'manual', manualId: e.id })}
                    aria-label={`${e.name}, ${windowLabel(e)}`}
                  />
                  <span className="pref-choice-card vsa-card">
                    <span className="vsa-tile">
                      <LogoPreview id={e.id} size={40} />
                      <span className="pref-choice-check" aria-hidden="true"><Icon name="check" /></span>
                    </span>
                    <span className="pref-theme-label vsa-name">{e.name}</span>
                    <span className="vsa-dates">{live ? 'Active now' : windowLabel(e)}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <p className="vsa-note" id="vsa-grid-note">
            {manual
              ? 'Pick any appearance, in or out of season. It applies right away.'
              : off ? 'Turn on Dynamic or Manual to use these.' : 'Switch to Manual to choose one yourself.'}
          </p>
        </fieldset>

        <div className="pref-inline-row">
          <div className="pref-inline-copy">
            <span className="pref-inline-title" id="vsa-anim-label">Festive animations</span>
            <span className="pref-inline-desc">
              {scope === 'admin'
                ? 'The admin console only shows a small, still logo accent.'
                : 'Gentle motion on the dashboard greeting. Off automatically on tracking and camera screens, and when your device asks for reduced motion.'}
            </span>
          </div>
          <button
            type="button" role="switch" aria-checked={prefs.animations} aria-labelledby="vsa-anim-label"
            disabled={off || scope === 'admin'}
            className={`pref-switch${prefs.animations && !off && scope !== 'admin' ? ' is-on' : ''}`}
            onClick={() => apply({ animations: !prefs.animations })}
          >
            <span className="pref-switch-thumb" />
          </button>
        </div>

        <p className="vsa-feedback" role="status" aria-live="polite">
          {saving ? 'Saving…' : saveError ? <span className="is-error">{saveError}</span> : saved ? 'Saved' : ' '}
        </p>
      </div>
    </section>
  );
}
