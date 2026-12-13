// Meal Review & Adjustment — client-side preview math.
//
// The SERVER recomputes every number on /preview and /meal; this module only
// keeps the form responsive while the user changes oil, extras or method. Keep
// the tables below in sync with backend/src/constants/cookingReference.js and
// the rules in backend/src/utils/mealCalc.js: tests/unit/mealReviewParity.test.js
// runs both and fails when the preview and the saved numbers drift apart.
//
// BASE vs TOTAL — the rule everything below depends on:
//   * an item's base is the food itself (the photo estimate, the user's typed
//     values, or a per-100 g reference scaled to the weight) with no added oil
//     and no extras;
//   * its total (calories, protein, … on the item) = base + oil + extras, or
//     the user's manual override.
// Items keep the base in base_values (for the item's current grams) and
// base_per100 (to rescale on a weight change). The server payload carries the
// base, never the total, so oil and extras are counted exactly once.
//
// A matched dish reference does NOT replace the photo estimate on its own: the
// estimate stands until the user changes the weight or picks a dish, exactly as
// the scan sheet showed it (same rule as scanReview.recalcForGrams).
import { normalizeGrams, round1, roundKcal } from './nutrition.js';

// A method is a label (it also drives form hints); it never changes the
// numbers — only oil and extras do (same rule as the server).
export const COOKING_METHODS = [
  { key: 'fried', label: 'Fried' },
  { key: 'deep_fried', label: 'Deep-fried' },
  { key: 'sauteed', label: 'Sautéed (ginisa)' },
  { key: 'grilled', label: 'Grilled' },
  { key: 'boiled', label: 'Boiled' },
  { key: 'stewed', label: 'Stewed / braised' },
  { key: 'ginataan', label: 'Ginataan (coconut milk)' },
  { key: 'steamed', label: 'Steamed' },
  { key: 'baked', label: 'Baked / roasted' },
  { key: 'air_fried', label: 'Air-fried' },
  { key: 'raw', label: 'Raw' },
  { key: 'other', label: 'Other' },
  { key: 'unknown', label: 'Unknown' },
];

export const OILS = {
  none: { label: 'No added oil' },
  // Cooked in its own fat: nothing added, the melted fat is part of the food.
  own_fat: { label: 'Own fat only (sariling taba)', per100: null, units: null },
  palm: { label: 'Palm oil', per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: 49.3, monounsaturated_fat: 37, polyunsaturated_fat: 9.3, sugar: 0, sodium: 0 }, units: { tsp: 4.5, tbsp: 13.5 } },
  olive: { label: 'Olive oil', per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: 13.8, monounsaturated_fat: 72.9, polyunsaturated_fat: 10.5, sugar: 0, sodium: 2 }, units: { tsp: 4.5, tbsp: 13.5 } },
  coconut: { label: 'Coconut oil', per100: { calories: 862, protein: 0, carbs: 0, fat: 100, saturated_fat: 86.5, monounsaturated_fat: 5.8, polyunsaturated_fat: 1.8, sugar: 0, sodium: 0 }, units: { tsp: 4.5, tbsp: 13.5 } },
  canola: { label: 'Canola oil', per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: 7.4, monounsaturated_fat: 63.3, polyunsaturated_fat: 28.1, sugar: 0, sodium: 0 }, units: { tsp: 4.5, tbsp: 13.5 } },
  soybean: { label: 'Soybean oil', per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: 15.7, monounsaturated_fat: 22.8, polyunsaturated_fat: 57.7, sugar: 0, sodium: 0 }, units: { tsp: 4.5, tbsp: 13.5 } },
  butter: { label: 'Butter', per100: { calories: 717, protein: 0.9, carbs: 0.1, fat: 81.1, saturated_fat: 51.4, monounsaturated_fat: 21, polyunsaturated_fat: 3, sugar: 0.1, sodium: 643 }, units: { tsp: 4.7, tbsp: 14.2 } },
  // Reused frying oil: same ~9 kcal/g, fat-type split unknown (it breaks down).
  reused: { label: 'Used / reused oil (gamit na mantika)', per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: null, monounsaturated_fat: null, polyunsaturated_fat: null, sugar: 0, sodium: 0 }, units: { tsp: 4.5, tbsp: 13.5 } },
  other: { label: 'Other oil / fat', per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: null, monounsaturated_fat: null, polyunsaturated_fat: null, sugar: 0, sodium: 0 }, units: { tsp: 4.5, tbsp: 13.5 } },
  unknown: { label: 'Unknown' },
};

export const OIL_TYPES = Object.keys(OILS);

export const EXTRA_REFERENCE = [
  { key: 'soy_sauce', name: 'Soy sauce', per100: { calories: 53, protein: 8.1, carbs: 4.9, fat: 0.6, sugar: 0.4, sodium: 5493 }, units: { tsp: 5, tbsp: 15 } },
  { key: 'oyster_sauce', name: 'Oyster sauce', per100: { calories: 51, protein: 1.4, carbs: 11, fat: 0.3, sugar: 5, sodium: 2733 }, units: { tsp: 5, tbsp: 16 } },
  { key: 'ketchup', name: 'Ketchup', per100: { calories: 101, protein: 1, carbs: 26, fat: 0.1, sugar: 21, sodium: 907 }, units: { tsp: 5, tbsp: 17 } },
  { key: 'mayonnaise', name: 'Mayonnaise', per100: { calories: 680, protein: 1, carbs: 0.6, fat: 75, sugar: 0.6, sodium: 635 }, units: { tsp: 4.6, tbsp: 14 } },
  { key: 'cheese', name: 'Cheese', per100: { calories: 403, protein: 24.9, carbs: 1.3, fat: 33.1, sugar: 0.5, sodium: 621 }, units: { slice: 20, tbsp: 7 } },
  { key: 'parmesan', name: 'Parmesan', per100: { calories: 431, protein: 38, carbs: 4.1, fat: 29, sugar: 0.9, sodium: 1529 }, units: { tsp: 3, tbsp: 6 } },
  { key: 'butter', name: 'Butter', per100: { calories: 717, protein: 0.9, carbs: 0.1, fat: 81.1, sugar: 0.1, sodium: 643 }, units: { tsp: 4.7, tbsp: 14.2 } },
  { key: 'breadcrumbs', name: 'Breadcrumbs', per100: { calories: 395, protein: 13.4, carbs: 71.9, fat: 5.3, sugar: 4.7, sodium: 732 }, units: { tsp: 2.5, tbsp: 7, cup: 108 } },
  { key: 'flour', name: 'Flour', per100: { calories: 364, protein: 10.3, carbs: 76.3, fat: 1, sugar: 0.3, sodium: 2 }, units: { tsp: 2.6, tbsp: 8, cup: 125 } },
  { key: 'cornstarch', name: 'Cornstarch', per100: { calories: 381, protein: 0.3, carbs: 91.3, fat: 0.1, sugar: 0, sodium: 9 }, units: { tsp: 2.7, tbsp: 8, cup: 128 } },
  { key: 'sugar', name: 'Sugar', per100: { calories: 387, protein: 0, carbs: 100, fat: 0, sugar: 100, sodium: 1 }, units: { tsp: 4, tbsp: 12.5, cup: 200 } },
  { key: 'honey', name: 'Honey', per100: { calories: 304, protein: 0.3, carbs: 82.4, fat: 0, sugar: 82.1, sodium: 4 }, units: { tsp: 7, tbsp: 21 } },
  { key: 'condensed_milk', name: 'Condensed milk', per100: { calories: 321, protein: 7.9, carbs: 54.4, fat: 8.7, sugar: 54.4, sodium: 127 }, units: { tbsp: 19, cup: 306 } },
  { key: 'cooking_cream', name: 'Cooking cream', per100: { calories: 340, protein: 2.1, carbs: 2.8, fat: 36, sugar: 2.8, sodium: 38 }, units: { tbsp: 15, cup: 240 } },
  { key: 'gravy', name: 'Gravy', per100: { calories: 50, protein: 1.5, carbs: 6.5, fat: 2, sugar: 1, sodium: 500 }, units: { tbsp: 15, cup: 240 } },
  { key: 'egg', name: 'Egg (binder)', per100: { calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5, sugar: 0.4, sodium: 142 }, units: { piece: 50 } },
  { key: 'bacon_bits', name: 'Bacon bits', per100: { calories: 476, protein: 32, carbs: 5, fat: 36, sugar: 0, sodium: 1600 }, units: { tsp: 3, tbsp: 8 } },
  { key: 'garlic', name: 'Garlic', per100: { calories: 149, protein: 6.4, carbs: 33.1, fat: 0.5, sugar: 1, sodium: 17 }, units: { tsp: 2.8, tbsp: 8.5, clove: 3 } },
  { key: 'vinegar', name: 'Vinegar', per100: { calories: 21, protein: 0, carbs: 0.9, fat: 0, sugar: 0.4, sodium: 5 }, units: { tsp: 5, tbsp: 15 } },
];

export const UNITS = ['g', 'tsp', 'tbsp', 'cup', 'slice', 'piece', 'clove'];
const GENERIC_UNIT_GRAMS = { g: 1, gram: 1, grams: 1, tsp: 5, tbsp: 15, cup: 240 };

const MAIN = ['calories', 'protein', 'carbs', 'fat'];
const FAT_PARTS = ['saturated_fat', 'trans_fat', 'polyunsaturated_fat', 'monounsaturated_fat'];
const EXTRA_PARTS = [...FAT_PARTS, 'sugar', 'sodium'];
const MICRO = [...FAT_PARTS, 'sugar', 'sodium'];
const ALL = [...MAIN, ...MICRO];
const numOrNull = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const str = (v) => (v === null || v === undefined ? '' : String(v));
const roundPart = (k, v) => (k === 'calories' || k === 'sodium' ? Math.round(v) : round1(v));

/** Every nutrient key, as a number or null (unknown). */
function pickNutrients(src) {
  return Object.fromEntries(ALL.map((k) => [k, numOrNull(src?.[k])]));
}

export function unitGramsFor(units, unit) {
  const u = String(unit || '').toLowerCase();
  if (!u) return null;
  if (units && Number(units[u]) > 0) return Number(units[u]);
  if (Number(GENERIC_UNIT_GRAMS[u]) > 0) return Number(GENERIC_UNIT_GRAMS[u]);
  return null;
}

export function oilGramsOf(oil) {
  if (!oil) return null;
  const direct = normalizeGrams(oil.grams);
  if (direct) return direct;
  const qty = Number(oil.quantity);
  if (!Number.isFinite(qty) || qty <= 0) return null;
  // An unknown oil type still weighs like oil (generic tsp/tbsp weights).
  const per = unitGramsFor(OILS[oil.type]?.units || OILS.other.units, oil.unit);
  return per ? normalizeGrams(qty * per) : null;
}

export function scalePer100(per100, grams) {
  const g = normalizeGrams(grams);
  if (!per100 || !g) return null;
  const f = g / 100;
  const out = {};
  for (const k of [...MAIN, 'sugar', 'sodium']) {
    const v = numOrNull(per100[k]);
    out[k] = v === null ? null : k === 'calories' ? roundKcal(v * f) : k === 'sodium' ? Math.round(v * f) : round1(v * f);
  }
  for (const k of FAT_PARTS) {
    const v = numOrNull(per100[k]);
    out[k] = v === null ? null : round1(v * f);
  }
  return out;
}

export function addNutrients(base, extra) {
  if (!extra) return base;
  const out = { ...base };
  for (const k of [...MAIN, ...EXTRA_PARTS]) {
    if (!(k in extra)) continue;
    if (out[k] === null || out[k] === undefined || extra[k] === null) { out[k] = null; continue; }
    const sum = Number(out[k]) + Number(extra[k]);
    out[k] = k === 'calories' || k === 'sodium' ? Math.round(sum) : round1(sum);
  }
  return out;
}

/**
 * Added cooking fat (mirror of backend mealCalc.computeOil):
 * none · own_fat (cooked in its own fat, nothing added) · included (amount kept,
 * not added) · added · estimated (unknown type, known amount → generic oil,
 * flagged) · unknown (no amount → not counted, flagged).
 */
export function computeOil(oil) {
  if (!oil || !oil.type || oil.type === 'none') return { nutrients: null, grams: null, status: 'none' };
  if (oil.type === 'own_fat') return { nutrients: null, grams: null, status: 'own_fat' };
  const typeKnown = Boolean(OILS[oil.type]?.per100);
  const ref = typeKnown ? OILS[oil.type] : OILS.other;
  const grams = oilGramsOf({ ...oil, type: typeKnown ? oil.type : 'other' });
  if (oil.included) return { nutrients: null, grams, status: 'included' };
  if (!grams) return { nutrients: null, grams: null, status: 'unknown' };
  return { nutrients: scalePer100(ref.per100, grams), grams, status: typeKnown ? 'added' : 'estimated' };
}

function findExtraRef(extra) {
  const key = String(extra?.key || '').trim().toLowerCase();
  if (key) {
    const byKey = EXTRA_REFERENCE.find((e) => e.key === key);
    if (byKey) return byKey;
  }
  const name = String(extra?.name || '').trim().toLowerCase();
  return name ? EXTRA_REFERENCE.find((e) => e.name.toLowerCase() === name) || null : null;
}

export function extraGramsOf(extra) {
  const ref = findExtraRef(extra);
  const direct = normalizeGrams(extra?.grams);
  if (direct) return direct;
  const qty = Number(extra?.quantity);
  if (!Number.isFinite(qty) || qty <= 0) return null;
  const per = unitGramsFor(ref?.units, extra?.unit);
  return per ? normalizeGrams(qty * per) : null;
}

export function computeExtra(extra) {
  const ref = findExtraRef(extra);
  const name = String(extra?.name || ref?.name || '').trim();
  if (!name) return null;
  const grams = extraGramsOf(extra);
  if (!grams) return { name, grams: null, nutrients: null, status: 'unresolved' };
  const per100 = extra?.per100 || ref?.per100 || null;
  if (!per100) {
    const own = {};
    let any = false;
    for (const k of [...MAIN, 'sugar', 'sodium']) {
      const v = numOrNull(extra?.[k]);
      if (v !== null) { own[k] = v; any = true; }
    }
    return any ? { name, grams, nutrients: own, status: 'added' } : { name, grams, nutrients: null, status: 'unresolved' };
  }
  return { name, grams, nutrients: scalePer100(per100, grams), status: 'added' };
}

/**
 * Compute one item. `base` can be:
 *   { reference: { per100 }, grams }  — scale the reference
 *   { manual: { calories, ... } }     — user-typed values for the whole portion
 *   { values: { calories, ... } }     — the base food for this portion
 */
export function computeItem(item, base) {
  const grams = normalizeGrams(item.grams);
  let nutrients = null;
  let baseSource = 'ai';
  if (base?.manual) {
    nutrients = {};
    for (const k of ALL) {
      const v = numOrNull(base.manual[k]);
      nutrients[k] = v === null ? null : roundPart(k, v);
    }
    baseSource = 'manual';
  } else if (base?.reference?.per100 && grams) {
    nutrients = scalePer100(base.reference.per100, grams);
    baseSource = 'reference';
  } else if (base?.values) {
    const values = pickNutrients(base.values);
    if (ALL.some((k) => values[k] !== null)) {
      nutrients = {};
      for (const k of ALL) nutrients[k] = values[k] === null ? null : roundPart(k, values[k]);
    }
  }
  if (!nutrients) {
    return { nutrients: null, oil: { status: 'none', grams: null }, extras: [], warnings: ['missing_nutrition'], incomplete: true };
  }

  const warnings = [];
  const oil = computeOil(item.oil);
  if (oil.status === 'unknown') warnings.push('oil_unknown');
  if (oil.status === 'estimated') warnings.push('oil_type_unknown');
  if (oil.status === 'included') warnings.push('oil_included_in_reference');

  const extras = (Array.isArray(item.extras) ? item.extras : []).map(computeExtra).filter(Boolean);
  for (const extra of extras) {
    if (extra.status === 'unresolved') warnings.push(`extra_unresolved:${extra.name}`);
  }

  let totals = nutrients;
  // Manual values describe the whole portion: the user already counted oil and
  // extras in them, so adding them again would double count.
  const manualFinal = baseSource === 'manual';
  if (!manualFinal && oil.nutrients) totals = addNutrients(totals, oil.nutrients);
  if (!manualFinal) {
    for (const extra of extras) if (extra.nutrients) totals = addNutrients(totals, extra.nutrients);
  }
  for (const k of MAIN) if (totals[k] === null || totals[k] === undefined) totals[k] = 0;

  return {
    nutrients: totals,
    oil: { status: oil.status, grams: oil.grams },
    extras,
    warnings,
    kcal_from_oil: manualFinal ? 0 : oil.nutrients?.calories || 0,
    kcal_from_extras: manualFinal ? 0 : extras.reduce((s, e) => s + (e.nutrients?.calories || 0), 0),
    base_source: baseSource,
    incomplete: !manualFinal && warnings.some((w) => w.startsWith('extra_unresolved:')),
  };
}

export function mealTotals(items = []) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  for (const item of items) {
    for (const k of MAIN) totals[k] += Number(item[k]) || 0;
  }
  totals.calories = Math.round(totals.calories);
  totals.protein = round1(totals.protein);
  totals.carbs = round1(totals.carbs);
  totals.fat = round1(totals.fat);
  return totals;
}

/** Per-100 g values derived from a portion (used when there is no reference). */
export function per100FromValues(item) {
  const g = Number(item?.grams);
  if (!(g > 0)) return null;
  const f = 100 / g;
  const out = {};
  for (const k of ALL) {
    out[k] = item?.[k] == null ? null : (Number(item[k]) || 0) * f;
  }
  return out;
}

/**
 * Review fields for a freshly scanned or typed item: its values ARE the base.
 * `source` says where they came from ('ai' photo estimate, 'user' typed values,
 * 'reference' scaled from `item.reference`).
 */
export function withReviewBase(item, source = 'ai') {
  return {
    ...item,
    base_values: pickNutrients(item),
    base_per100: source === 'reference' && item?.reference?.per100 ? item.reference.per100 : null,
    base_source: source,
  };
}

/**
 * The food itself, before added oil and extras:
 *   values  – base for the item's CURRENT weight
 *   per100  – density used when the weight changes (the matched reference
 *             first, like scanReview.densityOf; else the kept/derived density)
 * Review items carry base_values; reviewed diary rows get `base` from the
 * server; anything older has no oil or extras, so its totals are its base.
 */
export function baseOf(item) {
  const reference = item?.reference?.per100 ? item.reference : null;
  const values = pickNutrients(item?.base_values || item?.base || item);
  const grams = normalizeGrams(item?.grams);
  const derived = grams && values.calories !== null ? per100FromValues({ ...values, grams }) : null;
  return { reference, per100: reference?.per100 || item?.base_per100 || derived || null, values };
}

function baseSourceOf(item) {
  const s = item?.base_source || item?.estimate_source;
  return s === 'user' || s === 'reference' ? s : 'ai';
}

// Draft oil always edits as quantity + unit. A stored row only knows grams, so
// it reopens as "<grams> g" (a hidden grams value would otherwise win over a
// new quantity the user types).
function oilDraft(item) {
  const o = item?.oil && typeof item.oil === 'object' ? item.oil : null;
  const rawType = o ? o.type : item?.oil_type;
  const type = rawType ? (OILS[rawType] ? rawType : 'unknown') : 'none';
  const grams = normalizeGrams(o ? o.grams : item?.oil_grams);
  const qty = o && Number(o.quantity) > 0 ? str(o.quantity) : '';
  return {
    type,
    quantity: qty || (grams ? str(grams) : ''),
    unit: qty ? (o.unit || 'tsp') : (grams ? 'g' : (o?.unit || 'tsp')),
    grams: '',
    included: Boolean(o ? o.included : Number(item?.oil_included)),
  };
}

// Same for extras: restore the entered amount, or "<grams> g" when only the
// weight is known; the density comes from the reference or the stored values.
function extraDraft(e) {
  const name = String(e?.name || '').trim().toLowerCase();
  const ref = EXTRA_REFERENCE.find((r) => (e?.key && r.key === e.key) || r.name.toLowerCase() === name) || null;
  const grams = normalizeGrams(e?.grams);
  const hasQty = Number(e?.quantity) > 0 && Boolean(e?.unit);
  const per100 = e?.per100 || ref?.per100 || (grams && e?.calories != null ? per100FromValues({ ...e, grams }) : null);
  return {
    key: e?.key || ref?.key || '',
    name: e?.name || ref?.name || '',
    quantity: hasQty ? str(e.quantity) : (grams ? str(grams) : ''),
    unit: hasQty ? e.unit : (grams ? 'g' : 'tbsp'),
    grams: '',
    per100,
  };
}

/**
 * Scan item / manual draft / diary row → the editable review draft. Handles
 * both the scan-sheet shape and the snake_case diary row (edit flow).
 */
export function toReviewDraft(item) {
  const { reference, per100, values } = baseOf(item);
  return {
    food_name: item?.food_name || '',
    serving: item?.serving || '',
    grams: str(item?.grams),
    calories: str(item?.calories),
    protein: str(item?.protein),
    carbs: str(item?.carbs),
    fat: str(item?.fat),
    micros: Object.fromEntries(MICRO.map((k) => [k, numOrNull(item?.[k])])),
    reference,
    basePer100: per100,
    baseValues: values,
    baseGrams: normalizeGrams(item?.grams),
    baseSource: baseSourceOf(item),
    cooking_method: COOKING_METHODS.some((m) => m.key === item?.cooking_method) ? item.cooking_method : 'unknown',
    oil: oilDraft(item),
    extras: (Array.isArray(item?.extras) ? item.extras : []).map(extraDraft),
    manualEdited: Boolean(item?.manual || Number(item?.manual_override)),
    prep_warnings: [],
  };
}

/**
 * The draft's base for its current weight, and where it comes from. Unchanged
 * weight keeps the base as it was (e.g. the photo estimate); a new weight
 * rescales from the density — the matched reference when there is one.
 */
export function draftBase(draft) {
  const grams = normalizeGrams(draft.grams);
  if (!grams || grams === draft.baseGrams || !draft.basePer100) {
    return { values: pickNutrients(draft.baseValues), source: draft.baseSource || 'ai' };
  }
  return {
    values: scalePer100(draft.basePer100, grams),
    source: draft.reference ? 'reference' : (draft.baseSource || 'ai'),
  };
}

/** Recompute a draft from its base + oil + extras (unless hand-edited). */
export function recalcDraft(draft) {
  if (draft.manualEdited) return draft;
  const out = computeItem(
    { grams: draft.grams, oil: draft.oil, extras: draft.extras, cooking_method: draft.cooking_method },
    { values: draftBase(draft).values },
  );
  if (!out.nutrients) return draft;
  const n = out.nutrients;
  return {
    ...draft,
    calories: str(n.calories),
    protein: str(n.protein),
    carbs: str(n.carbs),
    fat: str(n.fat),
    micros: Object.fromEntries(MICRO.map((k) => [k, n[k] ?? null])),
    prep_warnings: out.warnings || [],
  };
}

function draftTotals(draft) {
  const totals = {};
  for (const k of MAIN) {
    const v = Math.max(0, Number(draft[k]) || 0);
    totals[k] = k === 'calories' ? roundKcal(v) : round1(v);
  }
  for (const k of MICRO) totals[k] = numOrNull(draft.micros?.[k]);
  return totals;
}

const draftOil = (oil) => ({
  type: oil?.type || 'none',
  quantity: oil?.quantity ?? '',
  unit: oil?.unit || 'tsp',
  grams: oil?.grams ?? '',
  included: Boolean(oil?.included),
});

/**
 * Editor draft → the review item kept in the sheet (scan result, manual entry
 * or a diary row being edited). Totals are what the sheet shows; base_* is
 * what the server adds oil and extras to.
 */
export function draftToItem(draft) {
  const base = draftBase(draft);
  const totals = draftTotals(draft);
  return {
    food_name: String(draft.food_name || '').trim(),
    serving: draft.serving || '',
    grams: normalizeGrams(draft.grams),
    ...totals,
    reference: draft.reference || null,
    base_values: base.values,
    base_per100: draft.basePer100 || null,
    base_source: base.source,
    cooking_method: draft.cooking_method || 'unknown',
    oil: draftOil(draft.oil),
    extras: (draft.extras || []).map((e) => ({
      key: e.key || '',
      name: e.name || '',
      quantity: e.quantity ?? '',
      unit: e.unit || 'g',
      grams: e.grams ?? '',
      per100: e.per100 || null,
    })),
    manual: draft.manualEdited ? { ...totals } : null,
    manual_override: Boolean(draft.manualEdited),
  };
}

const numOrUndef = (v) => (v === '' || v === null || v === undefined || !Number.isFinite(Number(v)) ? undefined : Number(v));

/**
 * Draft → the payload POST /preview, POST /:userId/meal and PUT /:userId/:itemId
 * expect. Top-level nutrients are the BASE food; the server adds oil and
 * extras. A reference travels only when the base was scaled from it (then the
 * server scales it again itself). `manual` is the user's own total, if any.
 */
export function draftToReviewItem(draft) {
  const base = draftBase(draft);
  const payload = {
    food_name: String(draft.food_name || '').trim(),
    serving: draft.serving || null,
    grams: numOrUndef(normalizeGrams(draft.grams)),
    cooking_method: draft.cooking_method || 'unknown',
    reference: base.source === 'reference' && draft.reference?.per100 ? draft.reference : null,
    source: base.source,
    oil: draft.oil
      ? {
          type: draft.oil.type || 'none',
          quantity: numOrUndef(draft.oil.quantity),
          unit: draft.oil.unit || null,
          grams: numOrUndef(draft.oil.grams),
          included: Boolean(draft.oil.included),
        }
      : null,
    extras: (draft.extras || []).map((e) => ({
      key: e.key || undefined,
      name: e.name || undefined,
      quantity: numOrUndef(e.quantity),
      unit: e.unit || undefined,
      grams: numOrUndef(e.grams),
      per100: e.per100 || undefined,
    })),
    manual: draft.manualEdited ? draftTotals(draft) : undefined,
  };
  for (const k of ALL) if (base.values[k] !== null) payload[k] = base.values[k];
  return payload;
}

/** Review item (scan sheet / manual entry / diary row) → saved-review payload item. */
export function reviewItemPayload(item) {
  const payload = draftToReviewItem(toReviewDraft(item));
  if (item?.ai_estimate) payload.ai_estimate = item.ai_estimate;
  return payload;
}

/**
 * Portion buttons (0.5×–2×). nutrition.scalePortion already scaled the weight
 * and the totals from the pre-scale snapshot (`portionBase`); this scales what
 * the totals are made of — base, oil, extras, override — from the same
 * snapshot and recomputes, so the sheet shows exactly what the server saves.
 */
export function scaleReviewItem(item, factor) {
  const f = Number(factor);
  const snap = item?.portionBase;
  if (!snap || !(f > 0)) return item;
  const amount = (v) => (Number(v) > 0 ? str(Math.round(Number(v) * f * 100) / 100) : v);
  const values = (src) => Object.fromEntries(
    Object.entries(pickNutrients(src)).map(([k, v]) => [k, v === null ? null : roundPart(k, v * f)]),
  );
  const next = { ...item };
  if (snap.base_values) next.base_values = values(snap.base_values);
  if (snap.manual) next.manual = values(snap.manual);
  if (snap.oil) next.oil = { ...snap.oil, quantity: amount(snap.oil.quantity), grams: amount(snap.oil.grams) };
  if (Array.isArray(snap.extras)) {
    next.extras = snap.extras.map((e) => ({ ...e, quantity: amount(e.quantity), grams: amount(e.grams) }));
  }
  const totals = draftToItem(recalcDraft(toReviewDraft(next)));
  for (const k of ALL) next[k] = totals[k];
  return next;
}
