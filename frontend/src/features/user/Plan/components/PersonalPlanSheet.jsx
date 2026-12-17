import { useState } from 'react';
import Modal from '../../../../components/ui/Modal.jsx';
import Icon from '../../../../components/Icon.jsx';
import './personalPlanSheet.css';

const TAGS = ['General', 'Strength', 'Cardio', 'Fat Loss', 'Mobility', 'Flexibility', 'Performance'];
const INTENSITIES = ['Low', 'Moderate', 'High'];
// Display-only helpers for the picker UI (values above are unchanged).
const TAG_ICONS = { General: 'apps', Strength: 'fitness_center', Cardio: 'directions_run', 'Fat Loss': 'local_fire_department', Mobility: 'self_improvement', Flexibility: 'sports_gymnastics', Performance: 'bolt' };
const LENGTH_PRESETS = [7, 14, 28, 56];

const labelCls = 'text-[length:var(--fs-10)] font-bold uppercase tracking-widest text-[var(--text-muted)]';

// Create/edit sheet for user-owned plans. Pure presentational: all API lives in usePlan.
// Create mode: initial == null (duration + generate visible). Edit mode: initial = plan
// (duration hidden — length stays fixed so days/progress keep matching).
export default function PersonalPlanSheet({ open = undefined, onClose = undefined, acting = undefined, error = undefined, onCreate = undefined, onGenerate = undefined, initial = undefined, onSave = undefined }) {
  const isEdit = Boolean(initial?.id);
  const [title, setTitle] = useState(initial?.title || '');
  const [tag, setTag] = useState(initial?.tag || 'General');
  const [intensity, setIntensity] = useState(initial?.intensity || 'Moderate');
  // Raw input value (string|number) so the number field can be emptied while
  // typing; Number() is applied in valid/submit below.
  const [durationDays, setDurationDays] = useState(/** @type {number | string} */ (7));
  const [description, setDescription] = useState(initial?.description || '');

  const valid = isEdit
    ? title.trim().length > 0
    : title.trim().length > 0 && Number(durationDays) >= 1 && Number(durationDays) <= 84;

  const submit = async () => {
    if (!valid || acting) return;
    if (isEdit) {
      const saved = await onSave?.(initial.id, {
        title: title.trim().slice(0, 100),
        tag, intensity, targetFocus: tag,
        description: description.trim().slice(0, 2000),
      });
      if (saved) onClose?.();
      return;
    }
    const created = await onCreate?.({
      title: title.trim().slice(0, 100),
      tag, intensity, targetFocus: tag,
      durationDays: Number(durationDays),
      description: description.trim().slice(0, 2000),
    });
    if (created) onClose?.();
  };

  const generate = async () => {
    if (acting) return;
    const data = await onGenerate?.();
    if (data?.planId) onClose?.();
  };

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={isEdit ? 'Edit personal plan' : 'New personal plan'}
      subtitle={isEdit ? 'Yours only — changes save instantly.' : 'Yours only — a 7-day starter is generated, edit anytime.'}
      icon={isEdit ? 'edit' : 'add'}
      footer={(
        <div className="pps-footer">
          {!isEdit && (
            <button
              type="button"
              onClick={generate}
              disabled={acting}
              className="pps-btn pps-btn--ghost"
            >
              <Icon name="auto_awesome" className="pps-btn-icon" />
              {acting ? 'Working…' : 'Generate from my goal'}
            </button>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={!valid || acting}
            className="pps-btn pps-btn--primary"
          >
            <Icon name={isEdit ? 'check' : 'add'} className="pps-btn-icon" />
            {acting ? 'Saving…' : isEdit ? 'Save changes' : 'Create plan'}
          </button>
        </div>
      )}
    >
      <div className="pps">
        <div className="pps-field">
          <label className={labelCls} htmlFor="personal-plan-title">Title</label>
          <input
            id="personal-plan-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. My Night-Shift Strength"
            maxLength={100}
            className="pps-input"
          />
        </div>

        <div className="pps-field">
          <span className={labelCls} id="personal-plan-tag">Focus</span>
          <div className="pps-tags" role="radiogroup" aria-labelledby="personal-plan-tag">
            {TAGS.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={tag === t}
                className={`pps-tag${tag === t ? ' is-active' : ''}`}
                onClick={() => setTag(t)}
              >
                <Icon name={TAG_ICONS[t] || 'apps'} className="pps-tag-icon" />
                <span>{t}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pps-field">
          <span className={labelCls} id="personal-plan-intensity">Intensity</span>
          <div className="pps-seg" role="radiogroup" aria-labelledby="personal-plan-intensity">
            {INTENSITIES.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={intensity === t}
                data-level={t}
                className={`pps-seg-btn${intensity === t ? ' is-active' : ''}`}
                onClick={() => setIntensity(t)}
              >
                <span className="pps-seg-dot" aria-hidden="true" />
                {t}
              </button>
            ))}
          </div>
        </div>

        {!isEdit && (
          <div className="pps-field">
            <label className={labelCls} htmlFor="personal-plan-days">Length (days, 1–84)</label>
            <div className="pps-length">
              <div className="pps-presets" role="group" aria-label="Quick lengths">
                {LENGTH_PRESETS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={Number(durationDays) === d}
                    className={`pps-preset${Number(durationDays) === d ? ' is-active' : ''}`}
                    onClick={() => setDurationDays(d)}
                  >
                    {d === 7 ? '1 wk' : `${d / 7} wks`}
                  </button>
                ))}
              </div>
              <div className="pps-days">
                <input
                  id="personal-plan-days"
                  type="number"
                  min={1}
                  max={84}
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className="pps-input pps-input--days"
                />
                <span className="pps-suffix" aria-hidden="true">days</span>
              </div>
            </div>
          </div>
        )}

        <div className="pps-field">
          <label className={labelCls} htmlFor="personal-plan-desc">Notes (optional)</label>
          <input
            id="personal-plan-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this plan for?"
            maxLength={2000}
            className="pps-input"
          />
        </div>

        <p className="pps-summary" aria-live="polite">
          <Icon name="calendar_month" className="pps-summary-icon" />
          <span>
            {title.trim() ? <strong>{title.trim()}</strong> : 'Untitled plan'}
            {' · '}{tag}{' · '}{intensity}
            {!isEdit && Number(durationDays) >= 1 ? ` · ${Number(durationDays)} day${Number(durationDays) === 1 ? '' : 's'}` : ''}
          </span>
        </p>

        {error ? <p role="alert" className="pps-error">{error}</p> : null}
      </div>
    </Modal>
  );
}
