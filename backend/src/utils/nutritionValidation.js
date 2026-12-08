// Photo-to-Macro: centralized validation of the AI's nutritional result. Pure, no I/O.
//
// The AI output is untrusted. Before it is shown or can be saved, this layer:
//   1. checks the payload shape (zod) and drops entries that are not real food items,
//   2. removes exact duplicate entries (same dish counted twice) and flags near-duplicates,
//   3. checks each item for physical impossibility and for energy consistency
//        kcal ≈ protein×4 + carbs×4 + fat×9   (tolerance below — never "fixed" by overwriting kcal),
//   4. recomputes the meal totals programmatically (never trusts an AI-written total),
//   5. reports `severe` problems (the caller may ask the AI to correct itself ONCE) and
//      user-facing reliability `notes` (estimate / multiple dishes / unclear ingredients / …).
//
// Values below are defaults; every one can be overridden per call or via env.
const { z } = require('zod');
const { normalizeFoodName } = require('./nutrition');

const envNum = (name, fallback) => {
  const v = Number.parseFloat(process.env[name]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
};

const DEFAULTS = Object.freeze({
  // Relative gap between stated kcal and macro-derived kcal that is merely noted (fibre, rounding,
  // alcohol and sugar alcohols legitimately explain small gaps). The prompt asks for ±5 %.
  kcalTolerance: envNum('NUTRITION_KCAL_TOLERANCE', 0.2),
  // Gap so large the numbers cannot describe the same food: worth one correction request.
  kcalSevereTolerance: envNum('NUTRITION_KCAL_SEVERE_TOLERANCE', 0.5),
  // Macro grams may never exceed the item's own weight (small slack for rounding).
  massSlackRatio: 1.1,
  massSlackGrams: 2,
  maxKcalPerGram: 9.5,        // pure fat ≈ 9; above this the portion or the kcal is wrong
  impossibleKcalPerGram: 12,  // cannot exist at all → severe
  maxItemKcal: 3500,
  maxMealKcal: 7000,
  minEnergyCheckKcal: 100,    // tiny portions: skip the percentage check (rounding dominates)
  maxItems: 8,
});

const SCENES = ['single_meal', 'shared_table'];
// Stable codes; the client maps them to short user-facing text (features/user/MealTracker/utils/scanReliability.js).
const NOTE_CODES = ['estimate', 'multiple_dishes', 'shared_table', 'unclear_ingredients', 'portion_uncertain', 'image_quality'];

const payloadSchema = z
  .object({
    items: z.array(z.unknown()).max(50),
    scene: z.unknown().optional(),
  })
  .passthrough();

const num = (v) => (v === null || v === undefined || v === '' ? NaN : Number(v));
const finite = (v) => Number.isFinite(num(v));
const r1 = (v) => Math.round(v * 10) / 10;

/** Energy implied by the macros. */
const macroKcal = (it) => num(it.protein) * 4 + num(it.carbs) * 4 + num(it.fat) * 9;

/** 'single_meal' unless the AI explicitly said it is a shared table / buffet. */
function normalizeScene(value) {
  const s = String(value || '').toLowerCase().replace(/[\s-]+/g, '_');
  return SCENES.includes(s) ? s : 'single_meal';
}

/**
 * Check one item. Returns the item (numbers normalized) with `problems` (severe codes, for the retry
 * logic) and `flags` (review reasons, merged into the item's review_reasons). Does not mutate input.
 */
function checkItem(raw, cfg) {
  const it = { ...raw };
  const problems = [];
  const flags = new Set(Array.isArray(raw.review_reasons) ? raw.review_reasons : []);

  const name = String(it.food_name || '').replace(/\s+/g, ' ').trim();
  if (!name || /^unknown food$/i.test(name)) return { it, valid: false, problems: ['unnamed_item'], flags };
  it.food_name = name.slice(0, 150);

  // Every numeric field must be finite and ≥ 0; anything else is treated as missing, not as a value.
  for (const k of ['calories', 'protein', 'carbs', 'fat']) {
    const v = num(it[k]);
    it[k] = Number.isFinite(v) && v >= 0 ? v : 0;
  }
  const weight = num(it.estimated_weight_g);
  if (it.estimated_weight_g != null && !(Number.isFinite(weight) && weight > 0)) delete it.estimated_weight_g;
  const w = Number.isFinite(weight) && weight > 0 ? weight : null;

  const mk = macroKcal(it);
  const energyBase = Math.max(it.calories, mk);
  if (energyBase >= cfg.minEnergyCheckKcal) {
    const gap = Math.abs(mk - it.calories) / energyBase;
    if (gap > cfg.kcalSevereTolerance) problems.push('energy_mismatch');
    if (gap > cfg.kcalTolerance) flags.add('macro_mismatch');
  }

  if (w) {
    const massG = it.protein + it.carbs + it.fat;
    if (massG > w * cfg.massSlackRatio + cfg.massSlackGrams) problems.push('impossible_mass');
    const density = Math.max(it.calories, mk) / w;
    if (density > cfg.impossibleKcalPerGram) problems.push('impossible_density');
    else if (density > cfg.maxKcalPerGram) flags.add('portion_unusual');
    if (w > 4000) flags.add('portion_unusual');
  }
  if (it.calories > cfg.maxItemKcal) flags.add('portion_unusual');

  if (it.review_reasons || flags.size) it.review_reasons = [...flags];
  return { it, valid: true, problems, flags };
}

/**
 * @param {{ items?: unknown[], scene?: unknown, suggestion?: string }} parsed  payload after JSON parse + per-item clamp
 * @param {Partial<typeof DEFAULTS> & { imageQualityNote?: boolean }} [options]
 * @returns {{
 *   items: object[], totals: { calories:number, protein:number, carbs:number, fat:number, sugar:number|null, sodium:number|null },
 *   scene: 'single_meal'|'shared_table', notes: string[], severe: string[], dropped: number
 * }}
 */
function validateAnalysis(parsed, options = {}) {
  const cfg = { ...DEFAULTS, ...options };
  const shape = payloadSchema.safeParse(parsed);
  if (!shape.success) {
    return { items: [], totals: emptyTotals(), scene: 'single_meal', notes: ['estimate'], severe: ['malformed_payload'], dropped: 0 };
  }

  const kept = [];
  const severe = new Set();
  let dropped = 0;
  const seen = new Map(); // normalized name -> kept item (duplicate detection)

  for (const raw of shape.data.items.slice(0, cfg.maxItems)) {
    if (!raw || typeof raw !== 'object') { dropped++; continue; }
    const { it, valid, problems } = checkItem(raw, cfg);
    if (!valid) { dropped++; continue; }

    const key = normalizeFoodName(it.food_name) || it.food_name.toLowerCase();
    const twin = seen.get(key);
    if (twin) {
      const sameNumbers = twin.calories === it.calories && twin.protein === it.protein
        && twin.carbs === it.carbs && twin.fat === it.fat;
      if (sameNumbers) { dropped++; continue; } // the same dish listed twice: count it once
      it.review_reasons = [...new Set([...(it.review_reasons || []), 'portion_unusual'])]; // likely double counting
      it._possible_duplicate = true;
    } else {
      seen.set(key, it);
    }
    for (const p of problems) severe.add(p);
    kept.push(it);
  }

  if (kept.length === 0) severe.add(shape.data.items.length ? 'no_valid_items' : 'empty_items');

  const items = kept.map((it) => { const { _possible_duplicate, ...clean } = it; return clean; });
  const totals = sumTotals(items);
  if (totals.calories > cfg.maxMealKcal) {
    for (const it of items) it.review_reasons = [...new Set([...(it.review_reasons || []), 'portion_unusual'])];
  }

  const scene = normalizeScene(shape.data.scene);
  const notes = ['estimate'];
  if (scene === 'shared_table') notes.push('shared_table');
  if (items.length >= 3) notes.push('multiple_dishes');
  if (items.some((i) => i.dish_confidence === 'low' || i.low_confidence)) notes.push('unclear_ingredients');
  if (items.some((i) => (i.review_reasons || []).some((r) => ['portion_unusual', 'macro_mismatch', 'macros_incomplete', 'model_unsure', 'calories_unusual'].includes(r)))) {
    notes.push('portion_uncertain');
  }
  if (options.imageQualityNote) notes.push('image_quality');

  return { items, totals, scene, notes: NOTE_CODES.filter((c) => notes.includes(c)), severe: [...severe], dropped };
}

function emptyTotals() {
  return { calories: 0, protein: 0, carbs: 0, fat: 0, sugar: null, sodium: null };
}

/** Meal totals computed from the items — never copied from the AI. */
function sumTotals(items) {
  const t = emptyTotals();
  for (const it of items) {
    t.calories += Number(it.calories) || 0;
    t.protein += Number(it.protein) || 0;
    t.carbs += Number(it.carbs) || 0;
    t.fat += Number(it.fat) || 0;
    if (it.sugar != null && Number.isFinite(Number(it.sugar))) t.sugar = (t.sugar || 0) + Number(it.sugar);
    if (it.sodium != null && Number.isFinite(Number(it.sodium))) t.sodium = (t.sodium || 0) + Number(it.sodium);
  }
  return {
    calories: Math.round(t.calories),
    protein: r1(t.protein),
    carbs: r1(t.carbs),
    fat: r1(t.fat),
    sugar: t.sugar == null ? null : r1(t.sugar),
    sodium: t.sodium == null ? null : Math.round(t.sodium),
  };
}

/**
 * After the one allowed retry: remove items whose numbers are physically impossible rather than
 * showing or saving them. (Merely noisy energy gaps are kept — they are flagged, not invalid.)
 */
function dropImpossibleItems(parsed, options = {}) {
  const cfg = { ...DEFAULTS, ...options };
  const items = (Array.isArray(parsed?.items) ? parsed.items : []).filter((raw) => {
    if (!raw || typeof raw !== 'object') return false;
    const { valid, problems } = checkItem(raw, cfg);
    return valid && !problems.includes('impossible_mass') && !problems.includes('impossible_density');
  });
  return { ...parsed, items };
}

const PROBLEM_TEXT = Object.freeze({
  impossible_mass: 'the grams of protein + carbs + fat exceed the food\'s own weight',
  impossible_density: 'the calories are impossibly high for the stated weight',
  energy_mismatch: 'calories disagree with protein×4 + carbs×4 + fat×9 by more than 50%',
  no_valid_items: 'no item had a usable name and nutrition',
  empty_items: 'the item list was empty although food is visible',
  malformed_payload: 'the JSON did not follow the required format',
});

/** One short instruction for the single correction request (no AI-written text is echoed back). */
function buildCorrectionNote(severe) {
  const reasons = [...new Set(severe)].map((c) => PROBLEM_TEXT[c]).filter(Boolean);
  if (!reasons.length) return '';
  return `\n\nCORRECTION: your previous answer was rejected because ${reasons.join('; ')}. Look at the photo again and answer with the same JSON format. For every item, estimated_weight_g must be at least protein + carbs + fat in grams, and (protein × 4) + (carbs × 4) + (fat × 9) must be within 20% of calories.`;
}

module.exports = {
  DEFAULTS,
  SCENES,
  NOTE_CODES,
  normalizeScene,
  checkItem,
  validateAnalysis,
  sumTotals,
  dropImpossibleItems,
  buildCorrectionNote,
};
