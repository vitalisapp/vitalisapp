// Cooking preparation + added-fat reference for the Meal Review & Adjustment flow.
//
// SOURCE: standard USDA-style per-100 g values for oils/fats and common extras,
// rounded for fitness use. Like utils/filipinoDishes.js these are APPROXIMATE and
// are the single place to edit when official FNRI/USDA data is wired in.
//
// Why a separate file: the review form lets a user pick how the dish was cooked
// and how much oil/fat was used. The photo alone cannot show that, so the AI
// prompt deliberately does NOT assume extra oil — the user supplies it here and
// the server adds it exactly once (oil_included guards double counting).
//
// Pure module: no I/O, safe to unit test and to expose via the reference endpoint.

// Whitelisted prep methods. `unknown` is stored explicitly, never treated as 0.
// A method is a LABEL (it also drives hints in the review form): it never
// changes the numbers by itself, because "fried" alone does not say how much
// fat went in — only the oil and extras the user enters do. Keys fit the
// VARCHAR(20) food_logs.cooking_method column.
const COOKING_METHODS = [
  'fried', 'deep_fried', 'sauteed', 'grilled', 'boiled', 'stewed', 'ginataan',
  'steamed', 'baked', 'air_fried', 'raw', 'other', 'unknown',
];

const COOKING_METHOD_LABELS = {
  fried: 'Fried',
  deep_fried: 'Deep-fried',
  sauteed: 'Sautéed (ginisa)',
  grilled: 'Grilled',
  boiled: 'Boiled',
  stewed: 'Stewed / braised',
  ginataan: 'Ginataan (coconut milk)',
  steamed: 'Steamed',
  baked: 'Baked / roasted',
  air_fried: 'Air-fried',
  raw: 'Raw',
  other: 'Other',
  unknown: 'Unknown',
};

// Household unit → grams, used only when the reference has no food-specific
// weight for that unit. tsp/tbsp follow a 0.9 g/ml oil / 1 g/ml water split.
const GENERIC_UNIT_GRAMS = { g: 1, gram: 1, grams: 1, tsp: 5, tbsp: 15, cup: 240 };

// Oils / fats. `calories` per 100 g is the Atwater constant for pure fat; butter
// carries water and protein, hence its lower value. Saturated/mono/poly are
// optional tracking — present for the common oils.
const OILS = {
  // Cooked in its own fat (liempo, longganisa, bagnet, bacon): no oil was
  // added. The fat that melts out comes from the food itself, so it is already
  // in the food's own values — nothing is added on top.
  own_fat: {
    label: 'Own fat only (sariling taba)',
    per100: null,
    units: null,
  },
  palm: {
    label: 'Palm oil',
    per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: 49.3, monounsaturated_fat: 37, polyunsaturated_fat: 9.3, sugar: 0, sodium: 0 },
    units: { tsp: 4.5, tbsp: 13.5 },
  },
  olive: {
    label: 'Olive oil',
    per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: 13.8, monounsaturated_fat: 72.9, polyunsaturated_fat: 10.5, sugar: 0, sodium: 2 },
    units: { tsp: 4.5, tbsp: 13.5 },
  },
  coconut: {
    label: 'Coconut oil',
    per100: { calories: 862, protein: 0, carbs: 0, fat: 100, saturated_fat: 86.5, monounsaturated_fat: 5.8, polyunsaturated_fat: 1.8, sugar: 0, sodium: 0 },
    units: { tsp: 4.5, tbsp: 13.5 },
  },
  canola: {
    label: 'Canola oil',
    per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: 7.4, monounsaturated_fat: 63.3, polyunsaturated_fat: 28.1, sugar: 0, sodium: 0 },
    units: { tsp: 4.5, tbsp: 13.5 },
  },
  soybean: {
    label: 'Soybean oil',
    per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: 15.7, monounsaturated_fat: 22.8, polyunsaturated_fat: 57.7, sugar: 0, sodium: 0 },
    units: { tsp: 4.5, tbsp: 13.5 },
  },
  butter: {
    label: 'Butter',
    per100: { calories: 717, protein: 0.9, carbs: 0.1, fat: 81.1, saturated_fat: 51.4, monounsaturated_fat: 21, polyunsaturated_fat: 3, sugar: 0.1, sodium: 643 },
    units: { tsp: 4.7, tbsp: 14.2 },
  },
  // Oil already used for frying before ("gamit na mantika"). Reheating does not
  // meaningfully change its calories (fat stays ~9 kcal per gram), but it breaks
  // down and is often a mix of oils, so its fat-type split is not known.
  reused: {
    label: 'Used / reused oil (gamit na mantika)',
    per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: null, monounsaturated_fat: null, polyunsaturated_fat: null, sugar: 0, sodium: 0 },
    units: { tsp: 4.5, tbsp: 13.5 },
  },
  other: {
    label: 'Other oil / fat',
    per100: { calories: 884, protein: 0, carbs: 0, fat: 100, saturated_fat: null, monounsaturated_fat: null, polyunsaturated_fat: null, sugar: 0, sodium: 0 },
    units: { tsp: 4.5, tbsp: 13.5 },
  },
};

// `none` and `own_fat` add nothing; `unknown` is stored as an explicit estimate
// gap (the UI shows "oil not counted") so it can never silently become zero
// calories. Keys fit the VARCHAR(20) food_logs.oil_type column.
const OIL_TYPES = ['none', 'own_fat', 'palm', 'olive', 'coconut', 'canola', 'soybean', 'butter', 'reused', 'other', 'unknown'];

// Common extras. `units` holds food-specific household weights; anything not
// listed falls back to GENERIC_UNIT_GRAMS. Unknown names are estimated through
// the existing /estimate-density endpoint and stored with source 'ai'.
const EXTRA_REFERENCE = [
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

const UNITS = ['g', 'tsp', 'tbsp', 'cup', 'slice', 'piece', 'clove'];

// Names that mean "this reference already contains the cooking fat" — used only
// as a hint in the UI copy; the user confirms via oil_included.
const OIL_INCLUDED_HINT = 'reference_already_includes_fat';

function unitGramsFor(units, unit) {
  const u = String(unit || '').toLowerCase();
  if (!u) return null;
  if (units && Number.isFinite(Number(units[u])) && Number(units[u]) > 0) return Number(units[u]);
  if (Number.isFinite(Number(GENERIC_UNIT_GRAMS[u])) && Number(GENERIC_UNIT_GRAMS[u]) > 0) return Number(GENERIC_UNIT_GRAMS[u]);
  return null;
}

function oilUnitGrams(unit) {
  return unitGramsFor({ tsp: 4.5, tbsp: 13.5 }, unit);
}

/** Static payload for the GET /review-reference endpoint (no secrets). */
function reviewReference() {
  return {
    methods: COOKING_METHODS.map((key) => ({ key, label: COOKING_METHOD_LABELS[key] })),
    oils: OIL_TYPES.map((key) => ({
      key,
      label: key === 'none' ? 'No added oil' : key === 'unknown' ? 'Unknown' : OILS[key].label,
      per100: OILS[key]?.per100 || null,
      units: OILS[key]?.units || null,
    })),
    extras: EXTRA_REFERENCE.map(({ key, name, per100, units }) => ({ key, name, per100, units })),
    units: UNITS,
    genericUnitGrams: GENERIC_UNIT_GRAMS,
  };
}

module.exports = {
  COOKING_METHODS,
  COOKING_METHOD_LABELS,
  OILS,
  OIL_TYPES,
  EXTRA_REFERENCE,
  UNITS,
  GENERIC_UNIT_GRAMS,
  OIL_INCLUDED_HINT,
  unitGramsFor,
  oilUnitGrams,
  reviewReference,
};
