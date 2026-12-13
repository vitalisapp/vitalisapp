import { useEffect, useMemo, useRef, useState } from 'react';
import Modal from '../../../../components/ui/Modal.jsx';
import Icon from '../../../../components/Icon.jsx';
import Spinner from '../../../../components/ui/Spinner.jsx';
import { MEAL_SLOTS, suggestMealSlot } from '../utils/mealSlots.js';
import { reliabilityLines } from '../utils/scanReliability.js';
import { REASON_TEXT, needsReview, reviewReasons } from '../../../../lib/scanReview.js';
import {
  COOKING_METHODS, OILS, OIL_TYPES, draftBase, recalcDraft, scalePer100, withReviewBase,
} from '../../../../lib/mealReview.js';
import {
  ADDON_GROUPS, OIL_AMOUNTS, addonGroupOf, cookingMethodLabel, cookingTip, describeExtra, describeOil,
  describeServing, entryToItem, estimateWarnings, mealTitle, newAddon, oilAmountKey, oilAmountPatch,
  pickAddonPatch, renamePieceCount, servingGrams, summarize, switchServingUnit, toEntry, unitsForExtra,
} from '../../../../lib/mealReviewFlow.js';
import { normalizeGrams } from '../../../../lib/nutrition.js';
import { userMessage } from '../../../../lib/errorMessages.js';

// Meal Review & Adjustment — the confirm step between "photo / typed values"
// and the food log (see "Meal UI and Flow"):
//   1. Review & Adjust Meal  – food, serving size, cooking method, oil, extras
//   2. Nutritional Estimate  – updated numbers + meal details
//   3. Log Meal              – saved only here; the server recomputes it all
// Photo scans, uploads, manual entries and diary edits all use this one form.

const BASE_LABEL = {
  reference: 'the reference values',
  ai: 'the photo estimate',
  user: 'my values',
};

const METHOD_ICON = {
  fried: 'skillet',
  deep_fried: 'local_fire_department',
  sauteed: 'cooking',
  grilled: 'outdoor_grill',
  boiled: 'soup_kitchen',
  stewed: 'stockpot',
  ginataan: 'ramen_dining',
  steamed: 'heat',
  baked: 'oven_gen',
  air_fried: 'mode_fan',
  raw: 'nutrition',
  other: 'more_horiz',
  unknown: 'help',
};

const OIL_LABEL = { none: 'None', unknown: 'Not sure' };
const cleanName = (name) => String(name || '').replace(/^[\p{Emoji}\s]+/u, '').trim();
let blankSeq = 0;

function Field({ label = undefined, hint = undefined, htmlFor = undefined, children = undefined }) {
  return (
    <div className="mt-rv-row">
      <label className="mt-rv-label" htmlFor={htmlFor}>
        {label}
        {hint && <span className="mt-rv-label-hint">{hint}</span>}
      </label>
      <div className="mt-rv-control">{children}</div>
    </div>
  );
}

// ── One food item: the "Review & Adjust" form ──────────────────────────────
export function ItemForm({ entry, mode = 'photo', multi = false, onUpdate = undefined, onEstimateDish = undefined }) {
  const { draft, serving } = entry;
  const [lookup, setLookup] = useState({ loading: false, error: '' });
  const [extraLoading, setExtraLoading] = useState(-1);
  const abortRef = useRef(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  const id = (name) => `rv-${entry.key}-${name}`;
  const setDraft = (fn) => onUpdate({ draft: fn });
  const reasons = entry.item?.reviewed ? [] : reviewReasons(entry.item || {});
  const alternatives = (entry.item?.alternatives || []).filter(
    (alt) => alt.name.toLowerCase() !== String(draft.food_name || '').trim().toLowerCase(),
  );
  const typedName = String(draft.food_name || '').trim();
  const nameChanged = typedName.toLowerCase() !== entry.origName.toLowerCase()
    && typedName.toLowerCase() !== String(draft.reference?.name || '').toLowerCase();

  // Serving size: pieces, servings or grams; the weight drives the maths. A
  // corrected piece count also corrects the count in the name ("3 pcs" → "2 pcs").
  const changeServing = (next) => {
    const grams = servingGrams(next);
    const recount = next.unit === 'piece' && serving.unit === 'piece';
    onUpdate({
      serving: next,
      draft: (d) => recalcDraft({
        ...d,
        grams: grams ? String(grams) : '',
        food_name: recount ? renamePieceCount(d.food_name, Number(serving.qty), Number(next.qty)) : d.food_name,
      }),
    });
  };

  // A picked dish becomes the base: its per-100 g values at the current weight.
  const applyDish = (dish) => {
    const grams = normalizeGrams(draft.grams) || normalizeGrams(dish.serving?.grams);
    if (!grams) {
      setLookup({ loading: false, error: 'Enter the serving size in grams first so this dish can be calculated.' });
      return;
    }
    onUpdate({
      serving: servingGrams(serving) ? serving : { qty: String(grams), unit: 'g', grams: serving.grams },
      draft: (d) => recalcDraft({
        ...d,
        food_name: dish.name,
        grams: String(grams),
        reference: { name: dish.name, source: dish.source || 'reference', per100: dish.per100, ...(dish.serving ? { serving: dish.serving } : {}) },
        basePer100: dish.per100,
        baseValues: scalePer100(dish.per100, grams),
        baseGrams: grams,
        baseSource: 'reference',
        manualEdited: false,
      }),
    });
    setLookup({ loading: false, error: '' });
  };

  const lookupDish = async (name = typedName) => {
    const dishName = String(name || '').trim();
    if (dishName.length < 2 || !onEstimateDish) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLookup({ loading: true, error: '' });
    try {
      const data = await onEstimateDish(dishName, controller.signal);
      if (controller.signal.aborted) return;
      if (!data?.per100) throw new Error('No nutrition found for that dish.');
      applyDish({ name: data.source === 'reference' ? data.name : dishName, per100: data.per100, source: data.source });
    } catch (err) {
      if (controller.signal.aborted || err?.name === 'AbortError') return;
      setLookup({ loading: false, error: userMessage(err, 'Could not find nutrition for this dish. Enter the values below instead.') });
    }
  };

  const pickAlternative = (alt) => {
    if (alt.per100) applyDish(alt);
    else {
      setDraft((d) => ({ ...d, food_name: alt.name }));
      lookupDish(alt.name);
    }
  };

  // ── Oil ──
  const oil = draft.oil;
  // "Own fat only" adds nothing, so it has no amount (like "None").
  const hasOil = oil.type !== 'none' && oil.type !== 'own_fat';
  const methodTip = cookingTip(draft.cooking_method, oil.type);
  const amountKey = oilAmountKey(oil);
  const oilHasAmount = amountKey !== 'unknown';
  const baseLabel = BASE_LABEL[draftBase(draft).source] || BASE_LABEL.ai;
  const changeOil = (patch) => setDraft((d) => recalcDraft({ ...d, oil: { ...d.oil, ...patch } }));
  const changeOilType = (type) => {
    // Picking an oil starts at 1 tsp (shown, and easy to change to "Not sure").
    const patch = { type };
    if (type !== 'none' && type !== 'own_fat' && oilAmountKey(oil) === 'unknown') Object.assign(patch, oilAmountPatch('tsp-1', oil));
    changeOil(patch);
  };

  // ── Additional ingredients ──
  const extras = draft.extras;
  const groupOn = (key) => extras.some((e) => addonGroupOf(e) === key);
  const toggleGroup = (key) => setDraft((d) => recalcDraft({
    ...d,
    extras: groupOn(key) ? d.extras.filter((e) => addonGroupOf(e) !== key) : [...d.extras, newAddon(key)],
  }));
  const updateExtra = (index, patch) => setDraft((d) => recalcDraft({
    ...d,
    extras: d.extras.map((e, i) => (i === index ? { ...e, ...patch } : e)),
  }));
  const removeExtra = (index) => setDraft((d) => recalcDraft({ ...d, extras: d.extras.filter((_, i) => i !== index) }));
  const addAnother = () => setDraft((d) => recalcDraft({ ...d, extras: [...d.extras, newAddon('other')] }));
  const estimateCustomExtra = async (index, name) => {
    const key = String(name || '').trim();
    if (key.length < 2 || !onEstimateDish) return;
    setExtraLoading(index);
    try {
      const data = await onEstimateDish(key);
      if (data?.per100) updateExtra(index, { name: key, per100: data.per100 });
    } catch {
      // Left unresolved: the estimate screen says it was not counted.
    } finally {
      setExtraLoading(-1);
    }
  };

  // ── Manual correction ──
  const changeMacro = (key) => (event) => setDraft((d) => ({ ...d, [key]: event.target.value, manualEdited: true }));
  const resetMacros = () => setDraft((d) => recalcDraft({ ...d, manualEdited: false }));

  return (
    <div className="mt-rv-form">
      {multi && (
        <div className="mt-rv-item-bar">
          <span>
            Editing <strong>{cleanName(typedName || entry.origName) || 'new food'}</strong>
          </span>
          <button type="button" className="mt-rv-link" onClick={() => onUpdate({ selected: !entry.selected })}>
            <Icon name={entry.selected ? 'remove_circle' : 'add_circle'} className="mt-rv-link-icon" />
            {entry.selected ? 'Remove from meal' : 'Add back to meal'}
          </button>
        </div>
      )}

      {reasons.length > 0 && (
        <ul className="mt-rv-reasons" aria-label="Why this needs a check">
          {reasons.map((code) => (
            <li key={code}>
              <Icon name={code === 'macro_mismatch' ? 'info' : 'warning'} className="mt-rv-reason-icon" />
              {REASON_TEXT[code]}
            </li>
          ))}
        </ul>
      )}

      <fieldset className="mt-rv-fields" disabled={!entry.selected}>
        <Field label="Food name" htmlFor={id('name')}>
          <input
            id={id('name')}
            className="mt-rv-input"
            value={draft.food_name}
            maxLength={150}
            placeholder="e.g. Grilled chicken with rice"
            onChange={(event) => setDraft((d) => ({ ...d, food_name: event.target.value }))}
          />
          {alternatives.length > 0 && (
            <div className="mt-rv-alts" role="group" aria-label="Did you mean">
              <span>Did you mean</span>
              {alternatives.map((alt) => (
                <button key={alt.name} type="button" className="mt-rv-alt" onClick={() => pickAlternative(alt)}>
                  {alt.name}
                </button>
              ))}
            </div>
          )}
          {nameChanged && typedName.length >= 2 && onEstimateDish && (
            <button type="button" className="mt-rv-link" onClick={() => lookupDish()} disabled={lookup.loading}>
              <Icon name="refresh" className="mt-rv-link-icon" />
              {lookup.loading ? 'Finding nutrition…' : `Find nutrition for “${typedName.slice(0, 30)}”`}
            </button>
          )}
          {lookup.error && <p className="mt-rv-error" role="alert">{lookup.error}</p>}
        </Field>

        <Field label="Serving size" htmlFor={id('qty')}>
          <div className="mt-rv-inline">
            <input
              id={id('qty')}
              className="mt-rv-input mt-rv-input--qty"
              type="number"
              min="0"
              inputMode="decimal"
              value={serving.qty}
              placeholder={serving.unit === 'g' ? 'grams' : '1'}
              step={serving.unit === 'piece' ? '1' : 'any'}
              onChange={(event) => changeServing({ ...serving, qty: event.target.value })}
            />
            <select
              className="mt-rv-select"
              aria-label="Serving unit"
              value={serving.unit}
              onChange={(event) => changeServing(switchServingUnit(serving, event.target.value))}
            >
              {serving.pieceGrams && <option value="piece">pcs</option>}
              {serving.grams && <option value="serving">serving</option>}
              <option value="g">g</option>
            </select>
            {serving.unit !== 'g' && servingGrams(serving) && (
              <span className="mt-rv-approx">
                (≈ {servingGrams(serving)} g{serving.unit === 'piece' ? `, ${serving.pieceGrams} g each` : ''})
              </span>
            )}
          </div>
          {serving.unit === 'piece' && mode === 'photo' && (
            <p className="mt-rv-hint">Count looks off? Fix the number of pieces — the estimate follows it.</p>
          )}
          {!serving.grams && !servingGrams(serving) && (
            <p className="mt-rv-hint">Weight not known — add grams if you can for a better estimate.</p>
          )}
        </Field>

        <Field label="Cooking method" htmlFor={id('method')}>
          <div className="mt-rv-select-wrap">
            <Icon name={METHOD_ICON[draft.cooking_method] || 'cooking'} className="mt-rv-select-icon" />
            <select
              id={id('method')}
              className="mt-rv-select mt-rv-select--icon"
              value={draft.cooking_method}
              onChange={(event) => setDraft((d) => recalcDraft({ ...d, cooking_method: event.target.value }))}
            >
              {COOKING_METHODS.map((m) => (
                <option key={m.key} value={m.key}>{m.key === 'unknown' ? 'Not sure' : m.label}</option>
              ))}
            </select>
          </div>
          {methodTip && <p className="mt-rv-hint">{methodTip}</p>}
        </Field>

        <Field label="Cooking oil" hint="(optional)" htmlFor={id('oil')}>
          <div className="mt-rv-oil">
            <div className="mt-rv-select-wrap">
              <Icon name="water_drop" className="mt-rv-select-icon" />
              <select
                id={id('oil')}
                className="mt-rv-select mt-rv-select--icon"
                value={oil.type}
                onChange={(event) => changeOilType(event.target.value)}
              >
                {OIL_TYPES.map((key) => (
                  <option key={key} value={key}>{OIL_LABEL[key] || OILS[key].label}</option>
                ))}
              </select>
            </div>
            <label className="mt-rv-amount">
              <span>Amount</span>
              <select
                className="mt-rv-select"
                value={amountKey}
                disabled={!hasOil}
                onChange={(event) => changeOil(oilAmountPatch(event.target.value, oil))}
              >
                {OIL_AMOUNTS.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                <option value="custom">Other amount…</option>
                <option value="unknown">Not sure</option>
              </select>
            </label>
          </div>

          {hasOil && amountKey === 'custom' && (
            <div className="mt-rv-inline">
              <input
                className="mt-rv-input mt-rv-input--qty"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                aria-label="Oil amount"
                value={oil.quantity}
                onChange={(event) => changeOil({ quantity: event.target.value, grams: '' })}
              />
              <select
                className="mt-rv-select"
                aria-label="Oil unit"
                value={oil.unit}
                onChange={(event) => changeOil({ unit: event.target.value })}
              >
                {['tsp', 'tbsp', 'g'].map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          )}

          {hasOil && (
            <label className="mt-rv-check">
              <input
                type="checkbox"
                checked={oil.included}
                onChange={(event) => changeOil({ included: event.target.checked })}
              />
              <span>Already in {baseLabel}</span>
            </label>
          )}
          {hasOil && !oil.included && !oilHasAmount && (
            <p className="mt-rv-hint is-warn">
              <Icon name="warning" className="mt-rv-hint-icon" />
              Amount not sure — the oil is not counted. Pick an amount if you can.
            </p>
          )}
          {oil.type === 'unknown' && !oil.included && oilHasAmount && (
            <p className="mt-rv-hint">Type not sure — counted as generic oil (about 9 kcal per gram).</p>
          )}
          {hasOil && !oil.included && oilHasAmount && draftBase(draft).source === 'ai' && (
            <p className="mt-rv-hint">
              The photo estimate already counts the cooking fat it can see. Tick the box if this oil is not extra.
            </p>
          )}
          {oil.included && <p className="mt-rv-hint">Counted once — it is not added on top.</p>}
          {oil.type === 'own_fat' && (
            <p className="mt-rv-hint">
              Nothing is added — the fat that melted out is already part of the food&rsquo;s values. Ate the
              drippings too (e.g. poured over rice)? Add them under Additional ingredients → Other.
            </p>
          )}
          {oil.type === 'reused' && oilHasAmount && !oil.included && (
            <p className="mt-rv-hint">
              Counted like fresh oil (about 9 kcal per gram). Reheated oil breaks down, so its fat types are not known.
            </p>
          )}
        </Field>

        <div className="mt-rv-block">
          <p className="mt-rv-label">
            Additional ingredients <span className="mt-rv-label-hint">(optional)</span>
          </p>
          <div className="mt-rv-addons" role="group" aria-label="Additional ingredients">
            {ADDON_GROUPS.map((group) => (
              <label key={group.key} className={`mt-rv-addon ${groupOn(group.key) ? 'is-on' : ''}`}>
                <input type="checkbox" checked={groupOn(group.key)} onChange={() => toggleGroup(group.key)} />
                <span>{group.label}</span>
              </label>
            ))}
          </div>

          {extras.map((extra, index) => {
            const group = ADDON_GROUPS.find((g) => g.key === addonGroupOf(extra)) || ADDON_GROUPS[3];
            const custom = !extra.key;
            const units = unitsForExtra(extra);
            return (
              <div className="mt-rv-extra" key={`extra-${index}`}>
                <select
                  className="mt-rv-select mt-rv-extra-name"
                  aria-label={`${group.label} type`}
                  value={extra.key || '__custom'}
                  onChange={(event) => updateExtra(index, pickAddonPatch(event.target.value === '__custom' ? '' : event.target.value))}
                >
                  {group.refs.map((ref) => <option key={ref.key} value={ref.key}>{ref.name}</option>)}
                  {(group.allowCustom || custom) && <option value="__custom">Other…</option>}
                </select>
                {custom && (
                  <input
                    className="mt-rv-input mt-rv-extra-custom"
                    placeholder={group.key === 'sauce' ? 'e.g. Caesar dressing' : 'Ingredient name'}
                    aria-label="Ingredient name"
                    value={extra.name}
                    onChange={(event) => updateExtra(index, { name: event.target.value, per100: null })}
                    onBlur={() => estimateCustomExtra(index, extra.name)}
                  />
                )}
                <input
                  className="mt-rv-input mt-rv-extra-qty"
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  aria-label="Amount"
                  value={extra.quantity}
                  onChange={(event) => updateExtra(index, { quantity: event.target.value, grams: '' })}
                />
                <select
                  className="mt-rv-select mt-rv-extra-unit"
                  aria-label="Unit"
                  value={units.includes(extra.unit) ? extra.unit : units[0]}
                  onChange={(event) => updateExtra(index, { unit: event.target.value })}
                >
                  {units.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
                {extraLoading === index && <span className="mt-rv-hint" aria-live="polite">estimating…</span>}
                <button
                  type="button"
                  className="mt-rv-icon-btn"
                  aria-label={`Remove ${extra.name || 'ingredient'}`}
                  onClick={() => removeExtra(index)}
                >
                  <Icon name="close" />
                </button>
              </div>
            );
          })}
          {extras.length > 0 && (
            <button type="button" className="mt-rv-link" onClick={addAnother}>
              <Icon name="add" className="mt-rv-link-icon" /> Add another ingredient
            </button>
          )}
        </div>

        <details className="mt-rv-manual" open={draft.manualEdited || undefined}>
          <summary>Correct the nutrition values yourself</summary>
          <div className="mt-rv-macros">
            {[['calories', 'kcal'], ['protein', 'Protein (g)'], ['carbs', 'Carbs (g)'], ['fat', 'Fat (g)']].map(([key, label]) => (
              <label key={key} className="mt-rv-macro">
                <span>{label}</span>
                <input
                  className="mt-rv-input"
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  value={draft[key]}
                  onChange={changeMacro(key)}
                />
              </label>
            ))}
          </div>
          {draft.manualEdited ? (
            <div className="mt-rv-manual-note">
              <p className="mt-rv-hint">Your numbers replace the estimate (they already include the oil and extras).</p>
              <button type="button" className="mt-rv-link" onClick={resetMacros}>
                <Icon name="restart_alt" className="mt-rv-link-icon" /> Recalculate from the details above
              </button>
            </div>
          ) : (
            <p className="mt-rv-hint">
              {mode === 'photo' ? 'Only if you know better (e.g. from a label).' : 'Only if you know the exact values.'}
            </p>
          )}
        </details>
      </fieldset>
    </div>
  );
}

// ── Step 2: Nutritional Estimate (Updated) ─────────────────────────────────
export function EstimateView({ items, slot = 'Lunch', onSlot = undefined, onReviewItem = undefined, reliabilityNotes = undefined, suggestion = '' }) {
  const picked = items.filter((it) => it.selected !== false);
  const totals = summarize(items);
  const warnings = estimateWarnings(items);
  const unchecked = picked.filter((it) => !it.reviewed && needsReview(it));
  const allergens = picked.filter((it) => it.allergy_matches?.length);
  const single = picked.length === 1 ? picked[0] : null;
  const notes = reliabilityLines(reliabilityNotes);

  return (
    <div className="mt-rv-estimate">
      <div className="mt-rv-kcal">
        <div className="mt-rv-kcal-main">
          <Icon name="local_fire_department" className="mt-rv-kcal-icon" />
          <div>
            <p className="mt-rv-kcal-label">Estimated Calories</p>
            <p className="mt-rv-kcal-value">
              {totals.calories} <span>kcal</span>
            </p>
          </div>
        </div>
        {[['Protein', totals.protein], ['Carbs', totals.carbs], ['Fat', totals.fat]].map(([label, value]) => (
          <div key={label} className="mt-rv-kcal-macro">
            <p>{label}</p>
            <strong>{value} g</strong>
          </div>
        ))}
      </div>
      {(totals.sugar !== null || totals.sodium !== null) && (
        <p className={`mt-rv-micro ${totals.sodium >= 800 || totals.sugar >= 15 ? 'is-warn' : ''}`}>
          {totals.sugar !== null && <>Sugar <strong>{totals.sugar} g</strong></>}
          {totals.sugar !== null && totals.sodium !== null && ' · '}
          {totals.sodium !== null && <>Sodium <strong>{totals.sodium.toLocaleString()} mg</strong></>}
          {totals.sodium >= 800 ? ' · High sodium for one meal' : totals.sugar >= 15 ? ' · High sugar' : ''}
        </p>
      )}

      <section className="mt-rv-card" aria-labelledby="rv-details-title">
        <h3 className="mt-rv-card-title" id="rv-details-title">Meal Details</h3>
        {single ? (
          <ul className="mt-rv-details">
            <li><Icon name="restaurant" className="mt-rv-detail-icon" />{cleanName(single.food_name)}</li>
            <li><Icon name="scale" className="mt-rv-detail-icon" />{describeServing(single)}</li>
            <li>
              <Icon name={METHOD_ICON[single.cooking_method] || 'cooking'} className="mt-rv-detail-icon" />
              {single.cooking_method === 'unknown' ? 'Cooking method not set' : cookingMethodLabel(single.cooking_method)}
            </li>
            <li><Icon name="water_drop" className="mt-rv-detail-icon" />{describeOil(single.oil).text}</li>
            {(single.extras || []).map((extra, i) => (
              <li key={`${extra.name}-${i}`}><Icon name="add_circle" className="mt-rv-detail-icon" />{describeExtra(extra)}</li>
            ))}
          </ul>
        ) : (
          <ul className="mt-rv-items">
            {picked.map((it) => (
              <li key={it.key}>
                <div className="mt-rv-items-head">
                  <strong>{cleanName(it.food_name)}</strong>
                  <span>{Math.round(Number(it.calories) || 0)} kcal</span>
                </div>
                <p>
                  {[
                    describeServing(it),
                    it.cooking_method === 'unknown' ? null : cookingMethodLabel(it.cooking_method),
                    it.oil?.type && it.oil.type !== 'none' ? describeOil(it.oil).text : null,
                    ...(it.extras || []).map((e) => `+ ${describeExtra(e)}`),
                  ].filter(Boolean).join(' · ')}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {allergens.length > 0 && (
        <div className="mt-rv-notice mt-rv-notice--alert" role="alert">
          <Icon name="warning" className="mt-rv-notice-icon" fill={1} />
          <div>
            <strong>May contain your allergens</strong>
            <ul>
              {allergens.map((it) => (
                <li key={it.key}>{cleanName(it.food_name)} — {it.allergy_matches.join(', ')}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {(warnings.length > 0 || unchecked.length > 0) && (
        <div className="mt-rv-notice mt-rv-notice--warn" role="status">
          <Icon name="error" className="mt-rv-notice-icon" />
          <ul>
            {unchecked.map((it) => (
              <li key={`chk-${it.key}`}>
                {cleanName(it.food_name)} may be inaccurate — {REASON_TEXT[reviewReasons(it).find((c) => c !== 'macro_mismatch')]?.toLowerCase() || 'please check it'}.{' '}
                <button type="button" className="mt-rv-link mt-rv-link--inline" onClick={() => onReviewItem?.(it.key)}>Review</button>
              </li>
            ))}
            {warnings.map((w) => <li key={w}>{w}</li>)}
          </ul>
        </div>
      )}

      <div className="mt-rv-slots" role="group" aria-label="Log as">
        <span className="mt-rv-label">Log as</span>
        <div className="mt-rv-slot-list">
          {MEAL_SLOTS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={slot === s}
              className={`mt-rv-slot ${slot === s ? 'is-active' : ''}`}
              onClick={() => onSlot?.(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-rv-notice mt-rv-notice--info">
        <Icon name="info" className="mt-rv-notice-icon" />
        <div>
          <p>
            Nutritional values are estimates based on the detected food and your inputs (portion, cooking
            method, oil, and ingredients). They are not 100% accurate.
          </p>
          {notes.length > 0 && (
            <ul className="mt-rv-notes" aria-label="How reliable is this estimate">
              {notes.map((line) => <li key={line}>{line}</li>)}
            </ul>
          )}
          {suggestion && <p className="mt-rv-suggestion">{suggestion}</p>}
        </div>
      </div>
    </div>
  );
}

// ── The modal: review → estimate → log ─────────────────────────────────────
export default function MealReviewModal({
  open = false,
  mode = 'photo',
  items = [],
  photo = null,
  initialKey = null,
  defaultSlot = undefined,
  isLogging = false,
  retryable = false,
  reliabilityNotes = undefined,
  suggestion = '',
  onClose = undefined,
  onLog = undefined,
  onRetake = undefined,
  onEstimateDish = undefined,
}) {
  const [entries, setEntries] = useState(() => {
    const list = items.map((it) => toEntry(it));
    const first = list.find((e) => e.key === initialKey) || list.find((e) => e.selected) || list[0];
    return list.map((e) => (first && e.key === first.key ? { ...e, visited: true } : e));
  });
  const [activeKey, setActiveKey] = useState(() => entries.find((e) => e.visited)?.key || null);
  const [step, setStep] = useState('review');
  const [slot, setSlot] = useState(() => defaultSlot || suggestMealSlot());
  const [error, setError] = useState('');
  const topRef = useRef(null);

  const reviewed = useMemo(() => entries.map(entryToItem), [entries]);
  const active = entries.find((e) => e.key === activeKey) || entries[0] || null;
  const selectedCount = entries.filter((e) => e.selected).length;

  // Each step starts at the top of the dialog body (it scrolls on its own).
  const goStep = (next) => {
    setStep(next);
    requestAnimationFrame(() => topRef.current?.parentElement?.scrollTo?.({ top: 0 }));
  };

  const selectEntry = (key) => {
    setError('');
    setActiveKey(key);
    setEntries((list) => list.map((e) => (e.key === key ? { ...e, visited: true } : e)));
  };

  const updateActive = (patch) => {
    setError('');
    setEntries((list) => list.map((e) => {
      if (e.key !== active?.key) return e;
      const next = { ...e, dirty: true };
      if (patch.draft) next.draft = patch.draft(e.draft);
      if (patch.serving) next.serving = patch.serving;
      if (patch.selected !== undefined) next.selected = patch.selected;
      return next;
    }));
  };

  const addFood = () => {
    blankSeq += 1;
    const item = withReviewBase({
      key: `added-${Date.now()}-${blankSeq}`,
      food_name: '',
      serving: '',
      grams: null,
      calories: 0, protein: 0, carbs: 0, fat: 0,
      sugar: null, sodium: null,
      selected: true, custom: true, reviewed: true, corrected: true,
      cooking_method: 'unknown',
      oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false },
      extras: [], manual: null, ai_estimate: null, allergy_matches: [], alternatives: [], review_reasons: [],
    }, 'user');
    const entry = { ...toEntry(item), origName: '', visited: true, dirty: true };
    setEntries((list) => [...list, entry]);
    setActiveKey(entry.key);
    setError('');
  };

  const updateEstimate = () => {
    const picked = entries.filter((e) => e.selected);
    if (picked.length === 0) {
      setError('Add at least one food to the meal.');
      return;
    }
    const unnamed = picked.find((e) => !String(e.draft.food_name || e.origName).trim());
    if (unnamed) {
      selectEntry(unnamed.key);
      setError('Enter a food name.');
      return;
    }
    const noPortion = picked.find((e) => e.serving.grams && !servingGrams(e.serving));
    if (noPortion) {
      selectEntry(noPortion.key);
      setError('Enter the serving size.');
      return;
    }
    // Items the user never opened keep their "may be inaccurate" flag: the
    // estimate screen lists them with a Review link instead of hiding it.
    goStep('estimate');
  };

  const close = () => {
    if (isLogging) return;
    onClose?.(reviewed);
  };

  const backToItem = (key) => {
    selectEntry(key);
    goStep('review');
  };

  const kicker = mode === 'edit' ? 'Editing a logged meal' : mode === 'manual' ? 'Manual entry' : 'AI Detection (Estimated)';
  const heroTitle = entries.length === 1
    ? cleanName(active?.draft.food_name) || active?.origName || 'New food'
    : mealTitle(reviewed);

  const footer = step === 'review' ? (
    <div className="mt-rv-footer">
      <button type="button" className="mt-rv-btn mt-rv-btn--ghost" onClick={close}>Cancel</button>
      <button type="button" className="mt-rv-btn mt-rv-btn--primary" onClick={updateEstimate}>
        <Icon name="refresh" className="mt-rv-btn-icon" />
        Update Estimate
      </button>
    </div>
  ) : (
    <div className="mt-rv-footer">
      <button type="button" className="mt-rv-btn mt-rv-btn--ghost" onClick={() => goStep('review')} disabled={isLogging}>
        Back to Edit
      </button>
      <button
        type="button"
        className="mt-rv-btn mt-rv-btn--primary"
        onClick={() => onLog?.({ items: reviewed, mealType: slot })}
        disabled={isLogging || selectedCount === 0}
        aria-busy={isLogging || undefined}
      >
        {isLogging ? <Spinner className="mt-rv-btn-spinner" /> : <Icon name="check_circle" className="mt-rv-btn-icon" />}
        {isLogging ? 'Saving…' : mode === 'edit' ? 'Save Changes' : 'Log Meal'}
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={open}
      onClose={close}
      title={step === 'review' ? 'Review & Adjust Meal' : 'Nutritional Estimate (Updated)'}
      size="xl"
      closeOnBackdrop={false}
      className="meal-tracker mt-rv"
      footer={footer}
    >
      <div ref={topRef} />
      {step === 'review' ? (
        <div className="mt-rv-review">
          <div className="mt-rv-hero">
            {photo ? (
              <img className="mt-rv-thumb" src={photo} alt="Your meal" />
            ) : (
              <span className="mt-rv-thumb mt-rv-thumb--empty" aria-hidden="true">
                <Icon name={mode === 'photo' ? 'image' : 'restaurant'} />
              </span>
            )}
            <div className="mt-rv-hero-copy">
              <p className="mt-rv-kicker">{kicker}</p>
              <h3 className="mt-rv-title">{heroTitle}</h3>
              <div className="mt-rv-chips" role="group" aria-label="Foods in this meal">
                {entries.length > 1 && entries.map((e) => {
                  const name = cleanName(e.draft.food_name) || e.origName || 'New food';
                  const flagged = !e.visited && needsReview({ ...e.item, selected: true });
                  return (
                    <button
                      key={e.key}
                      type="button"
                      aria-pressed={e.key === active?.key}
                      title={e.selected ? `Edit ${name}` : `${name} (removed)`}
                      className={`mt-rv-chip ${e.key === active?.key ? 'is-active' : ''} ${e.selected ? '' : 'is-excluded'}`}
                      onClick={() => selectEntry(e.key)}
                    >
                      {flagged && <span className="mt-rv-chip-dot" aria-label="needs a check" />}
                      {name.length > 22 ? `${name.slice(0, 21)}…` : name}
                    </button>
                  );
                })}
                {mode !== 'edit' && (
                  <button type="button" className="mt-rv-chip mt-rv-chip--add" onClick={addFood}>
                    <Icon name="add" className="mt-rv-chip-icon" /> Add food
                  </button>
                )}
              </div>
              {mode === 'photo' && onRetake && (
                <button type="button" className="mt-rv-link" onClick={onRetake}>
                  <Icon name="photo_camera" className="mt-rv-link-icon" /> Retake photo
                </button>
              )}
            </div>
          </div>

          {retryable && (
            <p className="mt-rv-notice mt-rv-notice--warn" role="alert">
              <Icon name="error" className="mt-rv-notice-icon" />
              AI is busy right now (high demand). Wait a moment and scan again — don&apos;t log this empty result.
            </p>
          )}

          {reviewed.some((it) => it.allergy_matches?.length) && (
            <p className="mt-rv-notice mt-rv-notice--alert" role="alert">
              <Icon name="warning" className="mt-rv-notice-icon" fill={1} />
              May contain your allergens:{' '}
              {reviewed.filter((it) => it.allergy_matches?.length).map((it) => `${cleanName(it.food_name)} (${it.allergy_matches.join(', ')})`).join('; ')}.
            </p>
          )}

          <p className="mt-rv-notice mt-rv-notice--info">
            <Icon name="info" className="mt-rv-notice-icon" />
            Please review and adjust the details to get a more accurate estimate.
          </p>

          {error && <p className="mt-rv-error" role="alert">{error}</p>}

          {active ? (
            <ItemForm
              key={active.key}
              entry={active}
              mode={mode}
              multi={entries.length > 1}
              onUpdate={updateActive}
              onEstimateDish={onEstimateDish}
            />
          ) : (
            <p className="mt-rv-hint">No food detected. Use “Add food” to enter it.</p>
          )}
        </div>
      ) : (
        <EstimateView
          items={reviewed}
          slot={slot}
          onSlot={setSlot}
          onReviewItem={backToItem}
          reliabilityNotes={reliabilityNotes}
          suggestion={suggestion}
        />
      )}
    </Modal>
  );
}
