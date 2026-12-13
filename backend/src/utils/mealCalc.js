// Meal review math — pure functions shared by the preview endpoint and the save
// path. The server is the source of truth: the client may show a local preview,
// but the numbers that get stored are always computed here.
//
// Rules that matter for the panel defence:
//   * every contributor is per-100 g x consumed grams / 100
//   * household units convert with the food-specific weight when known
//   * oil already inside the matched reference is NOT added twice
//   * `none` adds nothing; an unknown oil TYPE with a known amount counts as
//     generic oil (flagged); an unknown AMOUNT adds nothing but is flagged —
//     never a silent 0
//   * top-level item values are the base food only; oil/extras are added here
//   * a nutrient that any contributor leaves unknown stays unknown (null)
const {
  OILS,
  EXTRA_REFERENCE,
  COOKING_METHODS,
  unitGramsFor,
} = require('../constants/cookingReference');

const MAIN = ['calories', 'protein', 'carbs', 'fat'];
// Where an item's base values came from when no per-100 g reference is sent:
// the photo estimate, the user's typed values, or a client-scaled reference.
const BASE_SOURCES = ['ai', 'user', 'reference'];
const FAT_PARTS = ['saturated_fat', 'trans_fat', 'polyunsaturated_fat', 'monounsaturated_fat'];
const EXTRA_PARTS = [...FAT_PARTS, 'sugar', 'sodium'];

const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v));
const round1 = (v) => Math.round(Number(v) * 10) / 10;
const roundKcal = (v) => Math.max(0, Math.round(Number(v) || 0));

function normalizeGrams(v, { max = 10000 } = {}) {
  const n = num(v);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(max, Math.round(n * 10) / 10);
}

function scalePer100(per100, grams) {
  const g = normalizeGrams(grams);
  if (!per100 || !g) return null;
  const f = g / 100;
  const out = {};
  for (const k of [...MAIN, 'sugar', 'sodium']) {
    const v = num(per100[k]);
    out[k] = v === null ? null : k === 'calories' ? roundKcal(v * f) : k === 'sodium' ? Math.round(v * f) : round1(v * f);
  }
  for (const k of FAT_PARTS) {
    const v = num(per100[k]);
    out[k] = v === null ? null : round1(v * f);
  }
  return out;
}

/** Sum nutrient maps, propagating null (unknown) instead of treating it as 0. */
function addNutrients(base, extra) {
  if (!extra) return base;
  const out = { ...base };
  for (const k of [...MAIN, ...EXTRA_PARTS]) {
    if (!(k in extra)) continue;
    const a = out[k];
    const b = extra[k];
    if (a === null || b === null) { out[k] = null; continue; }
    const sum = (Number(a) || 0) + (Number(b) || 0);
    out[k] = k === 'calories' || k === 'sodium' ? Math.round(sum) : round1(sum);
  }
  return out;
}

function emptyNutrients() {
  return {
    calories: 0, protein: 0, carbs: 0, fat: 0,
    saturated_fat: null, trans_fat: null, polyunsaturated_fat: null, monounsaturated_fat: null,
    sugar: null, sodium: null,
  };
}

function oilGramsOf(oil) {
  if (!oil) return null;
  const direct = normalizeGrams(oil.grams);
  if (direct) return direct;
  const qty = num(oil.quantity);
  if (!Number.isFinite(qty) || qty <= 0) return null;
  const per = unitGramsFor(OILS[oil.type]?.units, oil.unit);
  if (!per) return null;
  return normalizeGrams(qty * per);
}

/**
 * Added cooking fat for one item.
 *   none      – no added oil, nothing counted
 *   own_fat   – cooked in its own fat (liempo, longganisa): nothing added, the
 *               melted fat is already in the food's values
 *   included  – the base values already contain this fat; amount kept, not added
 *   added     – known oil + amount, counted from that oil's reference
 *   estimated – amount known but oil type unknown: counted as generic oil (oils
 *               are all ~9 kcal/g), flagged so the user sees it is an estimate
 *   unknown   – no usable amount: NOT counted, flagged (never a silent zero)
 * @returns {{ nutrients: object|null, grams: number|null, status: string }}
 */
function computeOil(oil) {
  if (!oil || !oil.type || oil.type === 'none') return { nutrients: null, grams: null, status: 'none' };
  // Own fat only: nothing was added — the melted fat is part of the food.
  if (oil.type === 'own_fat') return { nutrients: null, grams: null, status: 'own_fat' };
  const typeKnown = Boolean(OILS[oil.type]?.per100);
  const ref = typeKnown ? OILS[oil.type] : OILS.other;
  const grams = oilGramsOf({ ...oil, type: typeKnown ? oil.type : 'other' });
  if (oil.included) return { nutrients: null, grams, status: 'included' };
  // A type was picked but no amount: keep it unknown rather than guessing.
  if (!grams) return { nutrients: null, grams: null, status: 'unknown' };
  return { nutrients: scalePer100(ref.per100, grams), grams, status: typeKnown ? 'added' : 'estimated' };
}

function findExtraReference(extra) {
  const key = String(extra?.key || '').trim().toLowerCase();
  if (key) {
    const byKey = EXTRA_REFERENCE.find((e) => e.key === key);
    if (byKey) return byKey;
  }
  const name = String(extra?.name || '').trim().toLowerCase();
  if (!name) return null;
  return EXTRA_REFERENCE.find((e) => e.name.toLowerCase() === name) || null;
}

/**
 * One extra ingredient. The density comes from (in order) an explicit per100
 * (custom AI estimate), the curated reference, or the extra's own values.
 */
function computeExtra(extra) {
  const ref = findExtraReference(extra);
  const name = String(extra?.name || ref?.name || '').trim().slice(0, 120);
  if (!name) return null;

  const directGrams = normalizeGrams(extra?.grams);
  const grams = directGrams
    || (Number(extra?.quantity) > 0 ? normalizeGrams(Number(extra.quantity) * (unitGramsFor(ref?.units, extra?.unit) || 0)) : null);
  // The amount as the user entered it, so an edit can show it again.
  const quantity = directGrams || (Number(extra?.quantity) > 0 ? Number(extra.quantity) : null);
  const unit = directGrams ? 'g' : (extra?.unit || null);

  // No weight and no per-unit weight: cannot be counted, must be surfaced.
  if (!grams) {
    return { name, grams: null, quantity, unit, nutrients: null, source: extra?.source || ref?.key || 'unknown', status: 'unresolved' };
  }

  let per100 = extra?.per100 && typeof extra.per100 === 'object' ? extra.per100 : null;
  let source = extra?.source || (ref ? 'reference' : 'manual');
  if (!per100 && ref) { per100 = ref.per100; source = 'reference'; }
  if (!per100) {
    // Values typed for the given weight: treat as consumed values, not per-100.
    const own = {};
    let any = false;
    for (const k of [...MAIN, 'sugar', 'sodium']) {
      const v = num(extra?.[k]);
      if (v !== null) { own[k] = v; any = true; }
    }
    if (!any) return { name, grams, quantity, unit, nutrients: null, source: 'unknown', status: 'unresolved' };
    return { name, grams, quantity, unit, nutrients: own, source: 'manual', status: 'added' };
  }

  return { name, grams, quantity, unit, nutrients: scalePer100(per100, grams), source, status: 'added' };
}

/**
 * Compute one meal item: base food + added oil + extras, minus the user override.
 */
function computeItem(item = {}) {
  const warnings = [];
  const method = COOKING_METHODS.includes(item.cooking_method) ? item.cooking_method : 'unknown';

  // ---- base food -----------------------------------------------------------
  let base = null;
  let baseSource = 'ai';
  const manual = item.manual && typeof item.manual === 'object' ? item.manual : null;
  const manualHasValues = manual && [...MAIN].some((k) => num(manual[k]) !== null);

  if (manualHasValues) {
    base = {};
    for (const k of [...MAIN, ...EXTRA_PARTS]) {
      const v = num(manual[k]);
      base[k] = v === null ? null : k === 'calories' || k === 'sodium' ? Math.round(v) : round1(v);
    }
    baseSource = 'manual';
  } else if (item.reference?.per100 && normalizeGrams(item.grams)) {
    base = scalePer100(item.reference.per100, item.grams);
    baseSource = 'reference';
  } else {
    // Top-level values are the BASE food for this portion (photo estimate,
    // typed values, or a reference already scaled by the client) — never the
    // total with oil/extras, which are added below exactly once.
    const own = {};
    let any = false;
    for (const k of [...MAIN, ...EXTRA_PARTS]) {
      const v = num(item[k]);
      if (v !== null) { own[k] = k === 'calories' || k === 'sodium' ? Math.round(v) : round1(v); any = true; }
    }
    if (any) base = own;
    if (BASE_SOURCES.includes(item.source)) baseSource = item.source;
  }

  if (!base) {
    return {
      food_name: String(item.food_name || 'Unknown food').slice(0, 200),
      grams: normalizeGrams(item.grams),
      cooking_method: method,
      nutrients: null,
      oil: { status: 'none', grams: null },
      extras: [],
      warnings: ['missing_nutrition'],
      incomplete: true,
      base_source: baseSource,
      kcal_from_oil: 0,
      kcal_from_extras: 0,
    };
  }

  // ---- oil -----------------------------------------------------------------
  const oil = computeOil(item.oil);
  if (oil.status === 'unknown') warnings.push('oil_unknown');
  if (oil.status === 'estimated') warnings.push('oil_type_unknown');
  if (oil.status === 'included') warnings.push('oil_included_in_reference');

  // ---- extras --------------------------------------------------------------
  const extras = (Array.isArray(item.extras) ? item.extras : []).slice(0, 20)
    .map(computeExtra)
    .filter(Boolean);
  for (const extra of extras) {
    if (extra.status === 'unresolved') warnings.push(`extra_unresolved:${extra.name}`);
  }

  let nutrients = base;
  // Manual values describe the whole portion (the user already accounted for
  // oil and extras), so adding them again would double count.
  const manualFinal = baseSource === 'manual';
  if (!manualFinal && oil.nutrients) nutrients = addNutrients(nutrients, oil.nutrients);
  if (!manualFinal) {
    for (const extra of extras) {
      if (extra.nutrients) nutrients = addNutrients(nutrients, extra.nutrients);
    }
  }

  // Ensure the four headline macros always exist as numbers.
  for (const k of MAIN) if (nutrients[k] === null || nutrients[k] === undefined) nutrients[k] = 0;

  return {
    food_name: String(item.food_name || 'Unknown food').slice(0, 200),
    grams: normalizeGrams(item.grams),
    cooking_method: method,
    nutrients,
    oil: { status: oil.status, grams: oil.grams, type: item.oil?.type || null },
    extras,
    warnings,
    incomplete: !manualFinal && warnings.some((w) => w === 'missing_nutrition' || w.startsWith('extra_unresolved:')),
    manual_override: baseSource === 'manual',
    base_source: baseSource,
    kcal_from_oil: oil.nutrients?.calories || 0,
    kcal_from_extras: extras.reduce((sum, e) => sum + (e.nutrients?.calories || 0), 0),
  };
}

/** Compute a whole meal (multiple items) and return item + meal totals. */
function computeMeal(items = []) {
  const computed = (Array.isArray(items) ? items : []).slice(0, 24).map(computeItem);
  const sums = emptyNutrients();
  for (const k of MAIN) sums[k] = 0;
  for (const k of EXTRA_PARTS) sums[k] = 0;
  // A nutrient stays unknown only if a contributor that SHOULD have it is null.
  const unknown = new Set();
  const warnings = new Set();
  let unknownOilItems = 0;
  let unresolvedExtras = 0;

  for (const item of computed) {
    for (const w of item.warnings) {
      if (w === 'oil_unknown') unknownOilItems += 1;
      else if (w.startsWith('extra_unresolved:')) unresolvedExtras += 1;
      else warnings.add(w);
    }
    if (!item.nutrients) continue;
    for (const k of [...MAIN, ...EXTRA_PARTS]) {
      const v = item.nutrients[k];
      if (v === null || v === undefined) { unknown.add(k); continue; }
      if (unknown.has(k)) continue;
      sums[k] = (Number(sums[k]) || 0) + Number(v);
    }
  }

  const totals = { ...sums };
  for (const k of MAIN) totals[k] = k === 'calories' ? roundKcal(totals[k]) : round1(totals[k] || 0);
  for (const k of EXTRA_PARTS) {
    if (unknown.has(k)) totals[k] = null;
    else totals[k] = k === 'sodium' ? Math.round(totals[k] || 0) : round1(totals[k] || 0);
  }

  if (unknownOilItems) warnings.add('oil_unknown');
  if (unresolvedExtras) warnings.add('extras_unresolved');

  return {
    items: computed,
    totals,
    warnings: [...warnings],
    unknown_oil_items: unknownOilItems,
    unresolved_extras: unresolvedExtras,
    kcal_from_oil: computed.reduce((s, i) => s + i.kcal_from_oil, 0),
    kcal_from_extras: computed.reduce((s, i) => s + i.kcal_from_extras, 0),
    incomplete: computed.some((i) => i.incomplete),
  };
}

/**
 * Base food values of a stored item: its stored totals minus the added oil and
 * the extras it was saved with. The edit form re-applies oil and extras to this
 * base, so they are never counted twice. A manual override is treated the same
 * way — the review form tells the user their numbers already include them.
 * A nutrient that was unknown in the stored total stays unknown (null).
 * @param {object} row     food_logs row (calories…, oil_type, oil_grams, oil_included)
 * @param {object[]} extras meal_item_extras rows of that item
 */
function baseFromStored(row, extras = []) {
  const out = {};
  for (const k of [...MAIN, ...EXTRA_PARTS]) out[k] = num(row?.[k]);
  const subtract = (part) => {
    if (!part) return;
    for (const k of [...MAIN, ...EXTRA_PARTS]) {
      const b = num(part[k]);
      if (out[k] === null || b === null) continue;
      const v = Math.max(0, out[k] - b);
      out[k] = k === 'calories' || k === 'sodium' ? Math.round(v) : round1(v);
    }
  };
  subtract(computeOil({
    type: row?.oil_type || null,
    grams: row?.oil_grams,
    included: Boolean(Number(row?.oil_included)),
  }).nutrients);
  for (const extra of Array.isArray(extras) ? extras : []) subtract(extra);
  for (const k of MAIN) if (out[k] === null) out[k] = 0;
  return out;
}

module.exports = {
  normalizeGrams,
  scalePer100,
  addNutrients,
  computeOil,
  computeExtra,
  computeItem,
  computeMeal,
  baseFromStored,
  BASE_SOURCES,
  MAIN,
  FAT_PARTS,
  EXTRA_PARTS,
};
