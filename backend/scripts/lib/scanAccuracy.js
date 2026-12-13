// Photo-to-Macro accuracy evaluation — scoring. Pure: no I/O, no AI calls.
//
// Compares what the scan pipeline returned for a photo with what was REALLY on
// the plate: the weight from a kitchen scale and the calories from a nutrition
// label, or FNRI PhilFCT per-100 g × that weight. Used by
// scripts/eval-filipino-scans.js; unit-tested in tests/unit/scan-accuracy.test.js.
//
// Error = (estimate − real) ÷ real × 100. Positive = the app over-estimates.
//
// Besides "AI only", each matched food is scored under what-if scenarios that
// separate the error sources (all computed, no extra AI calls):
//   pieces_fixed        – the user corrects only the piece count (review step)
//   weight_fixed        – the user enters the real weight (best-case review):
//                         what is left is the AI's calorie-density error
//   reference_ai_weight – reference per-100 g × the AI's weight (idea: let the
//                         AI estimate only the weight)
//   reference_real_weight – reference per-100 g × the real weight: checks the
//                         reference table itself against the real values

const { findDish, normalize } = require('../../src/utils/filipinoDishes');

const round1 = (v) => Math.round(v * 10) / 10;
const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const pos = (v) => {
  const n = num(v);
  return n !== null && n > 0 ? n : null;
};
const posInt = (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : null);

function scalePer100(per100, grams) {
  const f = grams / 100;
  return {
    calories: Math.round(Number(per100.calories) * f),
    protein: num(per100.protein) === null ? null : round1(per100.protein * f),
    carbs: num(per100.carbs) === null ? null : round1(per100.carbs * f),
    fat: num(per100.fat) === null ? null : round1(per100.fat * f),
  };
}

// ── Manifest ────────────────────────────────────────────────────────────────

/**
 * One food of a manifest entry. The real value comes from, in order:
 *   kcal (+ protein/carbs/fat)  – e.g. a nutrition label for this portion
 *   per100 + grams              – e.g. FNRI PhilFCT values × the weighed grams
 *   the reference table + grams – only for old-style entries; APPROXIMATE, so
 *                                 kept out of the accuracy numbers
 */
function normalizeFood(raw, index, warnings) {
  const name = String(raw?.name || '').trim();
  const label = name || `food #${index + 1}`;
  if (!name) warnings.push(`${label}: missing "name"`);
  const aliases = Array.isArray(raw?.aliases) ? raw.aliases.map((a) => String(a || '').trim()).filter(Boolean) : [];
  const grams = pos(raw?.grams);
  const pieces = posInt(raw?.pieces);
  let source = String(raw?.source || '').trim();
  let truth = null;
  let approximate = false;

  if (pos(raw?.kcal)) {
    truth = { calories: Math.round(num(raw.kcal)), protein: num(raw.protein), carbs: num(raw.carbs), fat: num(raw.fat) };
    source = source || 'kcal given';
  } else if (raw?.per100 && pos(raw.per100.calories)) {
    if (grams) truth = scalePer100(raw.per100, grams);
    else warnings.push(`${label}: "per100" needs the weighed "grams"`);
    source = source || 'per100 × grams';
  } else if (source === 'reference') {
    const dish = findDish(name);
    if (!dish) warnings.push(`${label}: not in the reference table (src/utils/filipinoDishes.js)`);
    else if (!grams) warnings.push(`${label}: weigh it — add "grams"`);
    else {
      truth = scalePer100(dish.per100, grams);
      approximate = true;
    }
  } else {
    warnings.push(`${label}: add the real value — "kcal" (label) or "per100" + "grams" (FNRI)`);
  }
  if (!grams) warnings.push(`${label}: no "grams" — weight accuracy cannot be checked`);
  return { name, aliases, grams, pieces, truth, source, approximate };
}

/**
 * Manifest entry → { file, note, foods, errors, warnings }.
 * Also accepts the old shape { file, expected, grams } (truth from the
 * approximate reference table, flagged as such).
 */
function normalizeEntry(raw) {
  const errors = [];
  const warnings = [];
  const file = String(raw?.file || '').trim();
  if (!file) errors.push('missing "file"');
  let foods = Array.isArray(raw?.foods) ? raw.foods : null;
  if (!foods && raw?.expected) foods = [{ name: raw.expected, grams: raw.grams, source: 'reference' }];
  if (!foods || foods.length === 0) errors.push('no "foods" listed');
  return {
    file,
    note: raw?.note ? String(raw.note) : '',
    foods: (foods || []).map((f, i) => normalizeFood(f, i, warnings)),
    errors,
    warnings,
  };
}

// ── Matching what the AI listed to what was really there ───────────────────

const tokens = (s) => new Set(s.split(' ').filter((t) => t.length > 1));

function similarNames(a, b) {
  if (!a || !b) return false;
  if (a === b || ` ${a} `.includes(` ${b} `) || ` ${b} `.includes(` ${a} `)) return true;
  const ta = tokens(a);
  const tb = tokens(b);
  const shared = [...ta].filter((t) => tb.has(t)).length;
  return shared / Math.max(1, new Set([...ta, ...tb]).size) >= 0.5;
}

const keyOf = (name) => ({ norm: normalize(name), dish: findDish(name)?.key || null });

function sameFood(keys, other) {
  return keys.some((k) => {
    // Two known, different reference dishes are different foods even when the
    // names overlap ("rice" vs "garlic fried rice").
    if (k.dish && other.dish) return k.dish === other.dish;
    return similarNames(k.norm, other.norm);
  });
}

/** 2 = the AI named this food, 1 = only among its "Did you mean…" alternatives, 0 = no. */
function matchScore(food, item) {
  const keys = [food.name, ...food.aliases].filter(Boolean).map(keyOf);
  if (keys.length === 0) return 0;
  if (sameFood(keys, keyOf(item?.food_name))) return 2;
  const alts = (Array.isArray(item?.alternatives) ? item.alternatives : [])
    .map((a) => (typeof a === 'string' ? a : a?.name))
    .filter(Boolean)
    .map(keyOf);
  return alts.some((alt) => sameFood(keys, alt)) ? 1 : 0;
}

/**
 * One-to-one pairing of real foods with AI items: best name match first, then
 * the closest weight. Returns per-food { itemIndex, match } and unpaired items.
 */
function matchFoods(foods, items) {
  const pairs = [];
  foods.forEach((food, fi) => items.forEach((item, ii) => {
    const score = matchScore(food, item);
    if (!score) return;
    const gap = food.grams && pos(item.estimated_weight_g) ? Math.abs(food.grams - item.estimated_weight_g) : Infinity;
    pairs.push({ fi, ii, score, gap });
  }));
  pairs.sort((a, b) => b.score - a.score || a.gap - b.gap);
  const byFood = new Map();
  const usedItems = new Set();
  for (const p of pairs) {
    if (byFood.has(p.fi) || usedItems.has(p.ii)) continue;
    byFood.set(p.fi, p);
    usedItems.add(p.ii);
  }
  return {
    foods: foods.map((_, fi) => {
      const p = byFood.get(fi);
      return p ? { itemIndex: p.ii, match: p.score === 2 ? 'top-1' : 'alternative' } : { itemIndex: null, match: 'missed' };
    }),
    extras: items.map((_, i) => i).filter((i) => !usedItems.has(i)),
  };
}

// ── Scoring ─────────────────────────────────────────────────────────────────

const pctError = (estimate, real) => (estimate === null || estimate === undefined || !(real > 0) ? null : round1(((estimate - real) / real) * 100));
const isFlagged = (item) => Boolean(item?.low_confidence || item?.dish_confidence === 'low' || (item?.review_reasons || []).length);

function referencePer100(item) {
  if (item?.reference?.per100 && pos(item.reference.per100.calories)) return item.reference.per100;
  return findDish(item?.food_name)?.per100 || null;
}

function realDishPer100(food) {
  for (const name of [food.name, ...food.aliases]) {
    const dish = findDish(name);
    if (dish) return dish.per100;
  }
  return null;
}

/** Score one photo: its manifest entry against the scan result for it. */
function scoreEntry(entry, aiResult) {
  const items = Array.isArray(aiResult?.items) ? aiResult.items : [];
  const { foods: matched, extras } = matchFoods(entry.foods, items);
  const anyFlagged = items.some(isFlagged);

  const foods = entry.foods.map((food, i) => {
    const { itemIndex, match } = matched[i];
    const item = itemIndex === null ? null : items[itemIndex];
    const real = food.truth?.calories ?? null;
    const aiKcal = item ? num(item.calories) : null;
    const aiGrams = item ? pos(item.estimated_weight_g) : null;
    const aiPieces = item ? posInt(item.piece_count) : null;

    const scenarios = { ai: aiKcal, pieces_fixed: null, weight_fixed: null, reference_ai_weight: null, reference_real_weight: null };
    if (item && aiKcal !== null) {
      if (food.pieces && aiPieces) scenarios.pieces_fixed = Math.round((aiKcal * food.pieces) / aiPieces);
      if (food.grams && aiGrams) scenarios.weight_fixed = Math.round((aiKcal / aiGrams) * food.grams);
      const ref = referencePer100(item);
      if (ref && aiGrams) scenarios.reference_ai_weight = scalePer100(ref, aiGrams).calories;
    }
    // The table vs the real value — meaningless when the "real" value IS the table.
    const realRef = food.approximate ? null : realDishPer100(food);
    if (realRef && food.grams) scenarios.reference_real_weight = scalePer100(realRef, food.grams).calories;

    return {
      name: food.name,
      source: food.source,
      approximate: food.approximate,
      real: { grams: food.grams, pieces: food.pieces, calories: real },
      match,
      ai: item
        ? {
            food_name: item.food_name,
            grams: aiGrams,
            pieces: aiPieces,
            calories: aiKcal,
            flagged: isFlagged(item),
            dish_confidence: item.dish_confidence || null,
            review_reasons: item.review_reasons || [],
          }
        : null,
      errors: {
        grams_pct: item ? pctError(aiGrams, food.grams) : null,
        kcal_pct: item ? pctError(aiKcal, real) : null,
      },
      scenarios,
      scenario_errors: Object.fromEntries(Object.entries(scenarios).map(([k, v]) => [k, pctError(v, real)])),
      // A wrong or missing dish the app did not warn about misleads the user.
      wrong_not_flagged: match !== 'top-1' && (item ? !isFlagged(item) : !anyFlagged),
    };
  });

  const realValues = entry.foods.map((f) => f.truth?.calories ?? null);
  const mealReal = realValues.every((v) => v !== null) && !entry.foods.some((f) => f.approximate)
    ? realValues.reduce((s, v) => s + v, 0)
    : null;
  const mealAi = items.reduce((s, it) => s + (num(it.calories) || 0), 0);

  return {
    file: entry.file,
    note: entry.note,
    foods,
    extra_items: extras.map((i) => ({ food_name: items[i].food_name, calories: num(items[i].calories) })),
    meal: { real_kcal: mealReal, ai_kcal: Math.round(mealAi), kcal_pct: pctError(mealAi, mealReal) },
  };
}

// ── Summary ─────────────────────────────────────────────────────────────────

/** Accuracy figures for a list of signed % errors. */
function errorStats(errors) {
  const v = errors.filter((e) => e !== null && Number.isFinite(e));
  if (v.length === 0) return { n: 0 };
  const abs = v.map(Math.abs).sort((a, b) => a - b);
  const mid = Math.floor(abs.length / 2);
  const within = (limit) => abs.filter((a) => a <= limit).length;
  return {
    n: v.length,
    mape: round1(abs.reduce((s, a) => s + a, 0) / abs.length),
    median: round1(abs.length % 2 ? abs[mid] : (abs[mid - 1] + abs[mid]) / 2),
    bias: round1(v.reduce((s, e) => s + e, 0) / v.length),
    within10: within(10),
    within20: within(20),
    within30: within(30),
  };
}

const SCENARIOS = ['pieces_fixed', 'weight_fixed', 'reference_ai_weight', 'reference_real_weight'];

function summarize(scored) {
  const foods = scored.flatMap((r) => r.foods);
  const counted = foods.filter((f) => !f.approximate && f.real.calories !== null);
  const kcal = { ai: errorStats(counted.map((f) => f.scenario_errors.ai)) };
  for (const s of SCENARIOS) {
    // Each scenario is compared with "AI only" on the SAME foods, so the
    // difference is the effect of that fix alone.
    const same = counted.filter((f) => f.scenario_errors[s] !== null && f.scenario_errors.ai !== null);
    kcal[s] = { ...errorStats(same.map((f) => f.scenario_errors[s])), ai_same_foods: errorStats(same.map((f) => f.scenario_errors.ai)) };
  }
  return {
    meals: scored.length,
    foods: foods.length,
    identification: {
      top1: foods.filter((f) => f.match === 'top-1').length,
      alternative: foods.filter((f) => f.match === 'alternative').length,
      missed: foods.filter((f) => f.match === 'missed').length,
      wrong_not_flagged: foods.filter((f) => f.wrong_not_flagged).length,
      extra_items: scored.reduce((s, r) => s + r.extra_items.length, 0),
    },
    weight: errorStats(foods.map((f) => f.errors.grams_pct)),
    kcal_food: kcal,
    kcal_meal: errorStats(scored.map((r) => r.meal.kcal_pct)),
    approximate_excluded: foods.filter((f) => f.approximate).length,
    no_real_value: foods.filter((f) => !f.approximate && f.real.calories === null).length,
  };
}

// ── CSV (one row per food, for a spreadsheet / the paper) ──────────────────

const CSV_COLUMNS = [
  ['file', (r) => r.file],
  ['food', (r, f) => f.name],
  ['real_source', (r, f) => f.source],
  ['real_grams', (r, f) => f.real.grams],
  ['real_pieces', (r, f) => f.real.pieces],
  ['real_kcal', (r, f) => f.real.calories],
  ['identified', (r, f) => f.match],
  ['ai_food', (r, f) => f.ai?.food_name],
  ['ai_grams', (r, f) => f.ai?.grams],
  ['ai_pieces', (r, f) => f.ai?.pieces],
  ['ai_kcal', (r, f) => f.ai?.calories],
  ['ai_flagged', (r, f) => (f.ai ? f.ai.flagged : '')],
  ['weight_error_pct', (r, f) => f.errors.grams_pct],
  ['kcal_error_pct', (r, f) => f.errors.kcal_pct],
  ['kcal_pieces_fixed', (r, f) => f.scenarios.pieces_fixed],
  ['kcal_weight_fixed', (r, f) => f.scenarios.weight_fixed],
  ['kcal_reference_ai_weight', (r, f) => f.scenarios.reference_ai_weight],
  ['kcal_reference_real_weight', (r, f) => f.scenarios.reference_real_weight],
  ['approximate_real_value', (r, f) => f.approximate],
];

const csvCell = (v) => {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function toCsv(scored) {
  const lines = [CSV_COLUMNS.map(([h]) => h).join(',')];
  for (const r of scored) for (const f of r.foods) lines.push(CSV_COLUMNS.map(([, get]) => csvCell(get(r, f))).join(','));
  return `${lines.join('\r\n')}\r\n`;
}

module.exports = {
  normalizeEntry,
  matchScore,
  matchFoods,
  scoreEntry,
  errorStats,
  summarize,
  toCsv,
  pctError,
  SCENARIOS,
};
