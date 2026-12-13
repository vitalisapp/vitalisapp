// Meal Review & Adjustment — form helpers for the 3-step flow
// (Photo-to-Macro → Review & Adjust Meal → Nutritional Estimate → Log Meal).
//
// No nutrition maths lives here: every number still comes from lib/mealReview.js
// (the same rules the server applies on save). This module only maps the
// simple form controls the user sees — "1 serving (≈ 300 g)", an oil amount
// dropdown, ingredient checkboxes — onto that review draft, and describes the
// result in plain words for the estimate screen.
import { COOKING_METHODS, EXTRA_REFERENCE, OILS, computeOil, draftToItem, recalcDraft, toReviewDraft } from './mealReview.js';
import { normalizeGrams, round1 } from './nutrition.js';

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const trimNum = (v) => String(Math.round(Number(v) * 100) / 100);

// ── Serving size ────────────────────────────────────────────────────────────

/**
 * Serving state for a review item:
 *   grams      – weight of ONE serving (the portion first detected or typed),
 *                so "1.5 servings" is 1.5 × that weight;
 *   pieceGrams – weight of one piece when the photo counted pieces (3 empanadas
 *                → "3 pcs", ≈ 40 g each). Correcting a wrong count is the
 *                quickest, most accurate portion fix a user can make.
 * Items with no known weight can only be entered in grams.
 */
export function servingStateOf(item) {
  const saved = item?.review_serving;
  const grams = normalizeGrams(item?.grams);
  const perServing = normalizeGrams(saved?.grams) || grams;
  const pieces = Number.isInteger(item?.piece_count) && item.piece_count >= 1 ? item.piece_count : null;
  const pieceGrams = normalizeGrams(saved?.pieceGrams) || (pieces && grams ? round1(grams / pieces) : null);
  if (saved && Number(saved.qty) > 0) {
    const usable = saved.unit === 'g' || (saved.unit === 'serving' && perServing) || (saved.unit === 'piece' && pieceGrams);
    if (usable) return { qty: trimNum(saved.qty), unit: saved.unit, grams: perServing, pieceGrams };
  }
  if (pieceGrams) return { qty: grams ? trimNum(grams / pieceGrams) : String(pieces), unit: 'piece', grams: perServing, pieceGrams };
  if (perServing) return { qty: grams ? trimNum(grams / perServing) : '1', unit: 'serving', grams: perServing, pieceGrams: null };
  return { qty: grams ? trimNum(grams) : '', unit: 'g', grams: null, pieceGrams: null };
}

/** Grams of one unit of a serving state ('g' → 1). */
function unitWeight(serving, unit = serving?.unit) {
  if (unit === 'g') return 1;
  if (unit === 'piece') return serving?.pieceGrams || null;
  return serving?.grams || null;
}

/** Weight in grams for a serving state, or null when not known yet. */
export function servingGrams(serving) {
  const qty = num(serving?.qty);
  if (!(qty > 0)) return null;
  const per = unitWeight(serving);
  return per ? normalizeGrams(round1(qty * per)) : null;
}

/** Switch unit and keep the same weight ("1.5 serving" ↔ "450 g" ↔ "3 pcs"). */
export function switchServingUnit(serving, unit) {
  if (unit === serving.unit) return serving;
  const per = unitWeight(serving, unit);
  if (!per) return serving;
  const grams = servingGrams(serving);
  return { ...serving, unit, qty: grams ? trimNum(grams / per) : (unit === 'g' ? '' : '1') };
}

const pieceText = (qty) => (qty === 1 ? '1 pc' : `${trimNum(qty)} pcs`);

/** Text saved in the diary's serving column. */
export function servingLabel(serving, originalServing = '') {
  const qty = num(serving?.qty);
  if (!(qty > 0)) return originalServing || '';
  if (serving.unit === 'g') return `${trimNum(qty)} g`;
  if (serving.unit === 'piece') return pieceText(qty);
  if (qty === 1) return originalServing || '1 serving';
  return `${trimNum(qty)} servings`;
}

/** "1 serving (≈ 300 g)" / "3 pcs (≈ 120 g)" / "150 g" for the estimate screen. */
export function describeServing(item) {
  const serving = servingStateOf(item);
  const grams = servingGrams(serving) || normalizeGrams(item?.grams);
  const qty = num(serving.qty);
  if (serving.unit === 'g' || !(qty > 0)) return grams ? `${trimNum(grams)} g` : (item?.serving || 'Portion not set');
  const count = serving.unit === 'piece' ? pieceText(qty) : qty === 1 ? '1 serving' : `${trimNum(qty)} servings`;
  return grams ? `${count} (≈ ${trimNum(grams)} g)` : count;
}

/**
 * Keep a counted name in step with a corrected count:
 * "Empanada (3 pcs)" → "Empanada (2 pcs)". Other names are left alone.
 */
export function renamePieceCount(name, from, to) {
  const a = Number(from);
  const b = Number(to);
  if (!name || !Number.isInteger(a) || !Number.isInteger(b) || b < 1 || a === b) return name;
  const re = new RegExp(`(?<![\\d.])${a}\\s*(pcs?|pieces?|sticks?)\\b`, 'i');
  return String(name).replace(re, (_, word) => {
    const w = word.toLowerCase();
    const one = w.startsWith('pc') ? 'pc' : w.startsWith('piece') ? 'piece' : 'stick';
    return `${b} ${b === 1 ? one : one === 'pc' ? 'pcs' : `${one}s`}`;
  });
}

// ── Cooking oil amount ──────────────────────────────────────────────────────

export const OIL_AMOUNTS = [
  { key: 'tsp-0.5', label: '½ tsp (2.5 mL)', short: '½ tsp', quantity: 0.5, unit: 'tsp' },
  { key: 'tsp-1', label: '1 tsp (5 mL)', short: '1 tsp', quantity: 1, unit: 'tsp' },
  { key: 'tsp-2', label: '2 tsp (10 mL)', short: '2 tsp', quantity: 2, unit: 'tsp' },
  { key: 'tbsp-1', label: '1 tbsp (15 mL)', short: '1 tbsp', quantity: 1, unit: 'tbsp' },
  { key: 'tbsp-2', label: '2 tbsp (30 mL)', short: '2 tbsp', quantity: 2, unit: 'tbsp' },
  { key: 'tbsp-3', label: '3 tbsp (45 mL)', short: '3 tbsp', quantity: 3, unit: 'tbsp' },
];

/** Which dropdown entry an oil draft matches: a preset, 'custom' or 'unknown'. */
export function oilAmountKey(oil) {
  const qty = num(oil?.quantity);
  const grams = num(oil?.grams);
  if (!(qty > 0) && !(grams > 0)) return 'unknown';
  if (!(grams > 0)) {
    const preset = OIL_AMOUNTS.find((p) => p.quantity === qty && p.unit === oil.unit);
    if (preset) return preset.key;
  }
  return 'custom';
}

/** Oil draft patch for a dropdown choice. */
export function oilAmountPatch(key, oil) {
  const preset = OIL_AMOUNTS.find((p) => p.key === key);
  if (preset) return { quantity: String(preset.quantity), unit: preset.unit, grams: '' };
  if (key === 'unknown') return { quantity: '', grams: '' };
  // Custom: keep what is there, or start from 1 tsp for the user to change.
  return Number(oil?.quantity) > 0 ? {} : { quantity: '1', unit: oil?.unit || 'tsp', grams: '' };
}

/** "Olive oil – 1 tsp (5 mL)" and its status, for the estimate screen. */
export function describeOil(oil) {
  const type = oil?.type || 'none';
  if (type === 'none') return { text: 'No added oil', status: 'none' };
  if (type === 'own_fat') return { text: 'Cooked in its own fat – no oil added', status: 'own_fat' };
  // "Used / reused oil (gamit na mantika)" → "Used / reused oil" in the details.
  const label = type === 'unknown' ? 'Oil (type not sure)' : (OILS[type]?.label || 'Oil').replace(/\s*\([^)]*\)$/, '');
  const status = computeOil(oil).status;
  const key = oilAmountKey(oil);
  const preset = OIL_AMOUNTS.find((p) => p.key === key);
  const amount = preset ? preset.label : key === 'custom' ? `${trimNum(oil.quantity || oil.grams)} ${oil.grams && !(Number(oil.quantity) > 0) ? 'g' : oil.unit}` : '';
  const withAmount = amount ? `${label} – ${amount}` : label;
  if (status === 'unknown') return { text: `${label} – amount not sure (not counted)`, status };
  if (status === 'included') return { text: `${withAmount} (already in the estimate)`, status };
  return { text: withAmount, status };
}

// ── Additional ingredients (checkbox groups) ───────────────────────────────

const refsFor = (keys) => keys.map((k) => EXTRA_REFERENCE.find((r) => r.key === k)).filter(Boolean);

export const ADDON_GROUPS = [
  { key: 'sauce', label: 'Sauce / Dressing', refs: refsFor(['soy_sauce', 'oyster_sauce', 'ketchup', 'mayonnaise', 'gravy', 'vinegar']), allowCustom: true },
  { key: 'cheese', label: 'Cheese', refs: refsFor(['cheese', 'parmesan']), allowCustom: false },
  { key: 'butter', label: 'Butter', refs: refsFor(['butter']), allowCustom: false },
  {
    key: 'other',
    label: 'Other',
    refs: refsFor(['breadcrumbs', 'flour', 'cornstarch', 'sugar', 'honey', 'condensed_milk', 'cooking_cream', 'egg', 'bacon_bits', 'garlic']),
    allowCustom: true,
  },
];

/** Which checkbox group an extra belongs to (custom names go under "Other"). */
export function addonGroupOf(extra) {
  if (ADDON_GROUPS.some((g) => g.key === extra?.group)) return extra.group;
  const key = String(extra?.key || '').toLowerCase();
  const name = String(extra?.name || '').trim().toLowerCase();
  for (const group of ADDON_GROUPS) {
    if (group.refs.some((r) => r.key === key || (!key && r.name.toLowerCase() === name))) return group.key;
  }
  return 'other';
}

/** Units that can actually be weighed for this extra (others would not count). */
export function unitsForExtra(extra) {
  const ref = EXTRA_REFERENCE.find((r) => r.key === extra?.key);
  if (ref) return [...Object.keys(ref.units || {}), 'g'];
  return ['g', 'tsp', 'tbsp', 'cup'];
}

/** A new extra for a group: one household unit of its first item, or a blank custom row. */
export function newAddon(groupKey) {
  const group = ADDON_GROUPS.find((g) => g.key === groupKey);
  if (!group) return null;
  if (groupKey === 'other') return { key: '', name: '', quantity: '1', unit: 'tbsp', grams: '', per100: null, group: 'other' };
  const ref = group.refs[0];
  const unit = Object.keys(ref.units || {})[0] || 'g';
  return { key: ref.key, name: ref.name, quantity: '1', unit, grams: '', per100: ref.per100, group: groupKey };
}

/** Extra draft patch after picking another ingredient in its row. */
export function pickAddonPatch(refKey) {
  const ref = EXTRA_REFERENCE.find((r) => r.key === refKey);
  if (!ref) return { key: '', name: '', per100: null };
  const unit = Object.keys(ref.units || {})[0] || 'g';
  return { key: ref.key, name: ref.name, per100: ref.per100, quantity: '1', unit, grams: '' };
}

export function describeExtra(extra) {
  const name = extra?.name || 'Ingredient';
  const qty = num(extra?.quantity) || num(extra?.grams);
  if (!(qty > 0)) return `${name} – amount not set`;
  const unit = num(extra?.quantity) > 0 ? extra.unit : 'g';
  return `${name} – ${trimNum(qty)} ${unit}`;
}

// ── Review entries ──────────────────────────────────────────────────────────

/** Scan item / manual entry / diary row → one editable entry of the review form. */
export function toEntry(item, key) {
  const draft = recalcDraft(toReviewDraft(item));
  return {
    key: key || item?.key,
    item,
    origName: String(item?.food_name || '').trim(),
    selected: item?.selected !== false,
    visited: false,
    dirty: false,
    serving: servingStateOf(item),
    draft: {
      ...draft,
      // Every extra remembers its checkbox group so a custom name stays under it.
      extras: draft.extras.map((e) => ({ ...e, group: addonGroupOf(e) })),
    },
  };
}

/**
 * Entry → the reviewed item kept in the meal (totals to show, base to save).
 * Same rules as the old per-item editor: a renamed dish drops the matched
 * reference, and the original AI estimate is carried untouched.
 */
export function entryToItem(entry) {
  const { draft } = entry;
  const name = String(draft.food_name || '').trim() || entry.origName;
  const nameChanged = name.toLowerCase() !== entry.origName.toLowerCase()
    && name.toLowerCase() !== String(draft.reference?.name || '').toLowerCase();
  const reviewed = draftToItem({
    ...draft,
    food_name: name,
    serving: servingLabel(entry.serving, entry.item?.serving),
    reference: nameChanged ? null : draft.reference,
  });
  // Keep each extra's checkbox group (a custom dressing stays under Sauce).
  reviewed.extras = reviewed.extras.map((e, i) => ({ ...e, group: draft.extras[i]?.group || addonGroupOf(e) }));
  return {
    ...entry.item,
    ...reviewed,
    key: entry.key,
    selected: entry.selected,
    reviewed: Boolean(entry.item?.reviewed || entry.visited),
    corrected: Boolean(entry.item?.corrected || entry.dirty),
    review_serving: {
      qty: num(entry.serving.qty),
      unit: entry.serving.unit,
      grams: entry.serving.grams,
      pieceGrams: entry.serving.pieceGrams || null,
    },
    // A corrected count is the count now (the name already says so).
    ...(entry.serving.unit === 'piece' && Number.isInteger(num(entry.serving.qty)) ? { piece_count: num(entry.serving.qty) } : {}),
    ...(entry.item?.ai_estimate ? { ai_estimate: entry.item.ai_estimate } : {}),
  };
}

export function cookingMethodLabel(key) {
  return COOKING_METHODS.find((m) => m.key === key)?.label || 'Unknown';
}

const FRYING = ['fried', 'deep_fried', 'sauteed'];

/**
 * A tip for the chosen cooking method, or null. The method itself never
 * changes the numbers (only oil and extras do), so the tip points the user to
 * the field that does.
 */
export function cookingTip(method, oilType) {
  const noOil = !oilType || oilType === 'none';
  if (FRYING.includes(method) && noOil) {
    return 'Cooked with oil? Pick it under Cooking oil — or “Own fat only” if it cooked in its own fat.';
  }
  if (method === 'deep_fried' && !noOil && oilType !== 'own_fat') {
    return 'Deep-fried: enter only the oil the food soaked up — not the oil left in the pan.';
  }
  if (method === 'ginataan') {
    return 'If the coconut milk (gata) is not in the values yet, add it under Additional ingredients → Other.';
  }
  return null;
}

/** Meal totals for the estimate screen (sugar/sodium only when known). */
export function summarize(items = []) {
  const picked = items.filter((it) => it.selected !== false);
  const sum = (k) => picked.reduce((s, it) => s + (Number(it[k]) || 0), 0);
  const known = (k) => picked.some((it) => it[k] !== null && it[k] !== undefined);
  return {
    calories: Math.round(sum('calories')),
    protein: round1(sum('protein')),
    carbs: round1(sum('carbs')),
    fat: round1(sum('fat')),
    sugar: known('sugar') ? round1(sum('sugar')) : null,
    sodium: known('sodium') ? Math.round(sum('sodium')) : null,
  };
}

/** Title for the meal: the dish, "A + B", or "4 items". */
export function mealTitle(items = []) {
  const names = items.filter((it) => it.selected !== false).map((it) => String(it.food_name || '').trim()).filter(Boolean);
  if (names.length === 0) return 'No items selected';
  if (names.length <= 2) return names.join(' + ');
  return `${names[0]} + ${names.length - 1} more`;
}

/**
 * Plain-language cautions for the estimate screen: what is NOT counted or not
 * known yet, so an unknown never reads as zero.
 */
export function estimateWarnings(items = []) {
  const out = [];
  for (const it of items.filter((x) => x.selected !== false)) {
    const name = String(it.food_name || 'Item').trim();
    const oil = describeOil(it.oil);
    if (oil.status === 'unknown') out.push(`${name}: oil amount not sure, so it is not counted.`);
    if (oil.status === 'estimated') out.push(`${name}: oil type not sure, counted as generic oil.`);
    if (it.oil?.type === 'reused' && oil.status === 'added') out.push(`${name}: used oil, counted like fresh oil (same calories).`);
    for (const extra of it.extras || []) {
      const hasAmount = Number(extra.quantity) > 0 || Number(extra.grams) > 0;
      const resolvable = extra.per100 || EXTRA_REFERENCE.some((r) => r.key === extra.key);
      if (!hasAmount || !resolvable) out.push(`${name}: ${extra.name || 'an ingredient'} could not be counted — check its amount.`);
    }
  }
  if (items.some((it) => it.selected !== false && it.oil?.type === 'reused')) {
    out.push('Oil heated again and again breaks down and can form harmful compounds (such as trans fats) — try not to reuse it many times.');
  }
  return out;
}
