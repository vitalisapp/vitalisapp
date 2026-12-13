// Meal Review & Adjustment — what the review sheet SHOWS must be what the
// server SAVES. Runs the real client module (frontend/src/lib/mealReview.js)
// through the same steps as the UI, then the real server path (previewMeal:
// sanitize + compute), and compares totals for every flow in the guide:
// photo scan, manual entry, oil, extras, portion scaling and editing a logged
// meal. Skipped when the frontend is not checked out next to the backend.
const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const { previewMeal } = require('../../src/services/foodLogs.service');
const { computeItem, baseFromStored } = require('../../src/utils/mealCalc');

const CLIENT = path.resolve(__dirname, '../../../frontend/src/lib/mealReview.js');
const NUTRITION = path.resolve(__dirname, '../../../frontend/src/lib/nutrition.js');
const FLOW = path.resolve(__dirname, '../../../frontend/src/lib/mealReviewFlow.js');
const skip = fs.existsSync(CLIENT) ? false : 'frontend/src/lib/mealReview.js not found';

let fe;
let flow;
let scalePortion;
before(async () => {
  if (skip) return;
  fe = await import(pathToFileURL(CLIENT).href);
  ({ scalePortion } = await import(pathToFileURL(NUTRITION).href));
  if (fs.existsSync(FLOW)) flow = await import(pathToFileURL(FLOW).href);
});

// The review form's draft maths: open → change → keep (returns the reviewed item).
function editorSave(item, change) {
  let draft = fe.recalcDraft(fe.toReviewDraft(item));
  draft = fe.recalcDraft(change(draft));
  const next = fe.draftToItem(draft);
  if (item.ai_estimate) next.ai_estimate = item.ai_estimate;
  return next;
}
// useNutritionTracker.editItem: the saved item replaces the scan item's fields.
const applyEdit = (item, patch) => ({ ...item, ...patch, manual: patch.manual ?? null });
// What the server stores for these items ("Confirm & Log Meal").
const saved = (...items) => previewMeal({ items: JSON.parse(JSON.stringify(items.map(fe.reviewItemPayload))) });
const shown = (item) => ({ calories: item.calories, protein: item.protein, carbs: item.carbs, fat: item.fat });
const savedMain = (meal, i = 0) => {
  const n = meal.items[i].nutrients;
  return { calories: n.calories, protein: n.protein, carbs: n.carbs, fat: n.fat };
};

const withOil = (type, quantity, unit) => (d) => ({ ...d, oil: { ...d.oil, type, quantity: String(quantity), unit } });

describe('meal review parity: what the sheet shows is what is saved', { skip }, () => {
  // A photo item exactly as the hook builds it from analyze-pic.
  const photo = (over = {}) => fe.withReviewBase({
    key: 'k1', food_name: 'Fried chicken', serving: '1 piece', grams: 250,
    calories: 500, protein: 40, carbs: 10, fat: 30,
    saturated_fat: 8, trans_fat: 0, polyunsaturated_fat: 6, monounsaturated_fat: 12, sugar: 1, sodium: 600,
    reference: null, cooking_method: 'unknown',
    oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false },
    extras: [], manual: null, ai_estimate: { calories: 500, protein: 40, carbs: 10, fat: 30 },
    ...over,
  }, 'ai');
  const chickenRef = { name: 'Chicken breast', per100: { calories: 165, protein: 31, carbs: 0, fat: 3.6 } };

  it('photo item, untouched', () => {
    const item = photo();
    assert.deepEqual(savedMain(saved(item)), shown(item));
  });

  it('photo item + 1 tbsp olive oil (oil counted once)', () => {
    const item = applyEdit(photo(), editorSave(photo(), withOil('olive', 1, 'tbsp')));
    assert.equal(item.calories, 619);
    assert.deepEqual(savedMain(saved(item)), shown(item));
  });

  it('photo item + soy sauce extra (extra counted once)', () => {
    const item = applyEdit(photo(), editorSave(photo(), (d) => ({
      ...d, extras: [{ key: 'soy_sauce', name: 'Soy sauce', quantity: '1', unit: 'tbsp', grams: '', per100: null }],
    })));
    assert.equal(item.calories, 508);
    assert.deepEqual(savedMain(saved(item)), shown(item));
  });

  it('editing the same item twice does not stack the oil', () => {
    const once = applyEdit(photo(), editorSave(photo(), withOil('palm', 1, 'tbsp')));
    const twice = applyEdit(once, editorSave(once, (d) => ({ ...d, cooking_method: 'fried' })));
    assert.equal(twice.calories, once.calories);
    assert.deepEqual(savedMain(saved(twice)), shown(twice));
  });

  it('photo estimate with a matched reference is not silently replaced by it', () => {
    const item = photo({ food_name: 'Chicken', grams: 150, calories: 400, protein: 30, carbs: 3, fat: 29, reference: chickenRef });
    assert.equal(savedMain(saved(item)).calories, 400);
  });

  it('changing the weight rescales from the matched reference, plus oil', () => {
    const base = photo({ food_name: 'Chicken', grams: 150, calories: 400, protein: 30, carbs: 3, fat: 29, reference: chickenRef });
    const item = applyEdit(base, editorSave(base, (d) => withOil('olive', 1, 'tsp')({ ...d, grams: '150.5' })));
    // Same weight → estimate kept; a new weight → 165 kcal/100 g + 1 tsp oil.
    assert.deepEqual(savedMain(saved(item)), shown(item));
    assert.equal(saved(item).items[0].base_source, 'reference');
  });

  it('the guide example: 150 g chicken (reference) + 1 tsp olive oil = 288 kcal', () => {
    const base = photo({ food_name: 'Chicken breast', grams: 150, calories: 248, protein: 46.5, carbs: 0, fat: 5.4, reference: chickenRef });
    const picked = editorSave(base, (d) => withOil('olive', 1, 'tsp')({
      ...d, reference: chickenRef, basePer100: chickenRef.per100, baseValues: fe.scalePer100(chickenRef.per100, 150), baseGrams: 150, baseSource: 'reference',
    }));
    const item = applyEdit(base, picked);
    assert.deepEqual(shown(item), { calories: 288, protein: 46.5, carbs: 0, fat: 9.9 });
    assert.deepEqual(savedMain(saved(item)), shown(item));
  });

  it('portion 2× after adding oil scales the oil with the portion', () => {
    const edited = applyEdit(photo(), editorSave(photo(), withOil('olive', 1, 'tbsp')));
    const doubled = fe.scaleReviewItem(scalePortion(edited, 2), 2);
    assert.equal(doubled.calories, 1239); // 1000 + 2 tbsp (27 g × 8.84 = 239) — oil doubled too
    assert.deepEqual(savedMain(saved(doubled)), shown(doubled));
  });

  it('portion 0.5× on an untouched photo item', () => {
    const half = fe.scaleReviewItem(scalePortion(photo(), 0.5), 0.5);
    assert.deepEqual(savedMain(saved(half)), shown(half));
  });

  it('manual override: the user\'s own total is saved as typed', () => {
    const item = applyEdit(photo(), editorSave(photo(), (d) => ({ ...d, calories: '450', protein: '35', manualEdited: true })));
    const meal = saved(item);
    assert.equal(meal.items[0].manual_override, true);
    assert.deepEqual(savedMain(meal), shown(item));
  });

  it('several items: meal totals are the sum of what each row showed', () => {
    const a = applyEdit(photo(), editorSave(photo(), withOil('coconut', 2, 'tsp')));
    const b = photo({ key: 'k2', food_name: 'Rice', grams: 200, calories: 260, protein: 5.4, carbs: 56, fat: 0.6 });
    const meal = saved(a, b);
    assert.equal(meal.totals.calories, a.calories + b.calories);
  });
});

describe('meal review parity: manual entry', { skip }, () => {
  // The hook's addManualDraft for typed values (no catalog density).
  const typed = () => fe.withReviewBase({
    food_name: 'Chicken', grams: 150, calories: 248, protein: 46.5, carbs: 0, fat: 5.4,
    saturated_fat: null, trans_fat: null, polyunsaturated_fat: null, monounsaturated_fat: null, sugar: null, sodium: null,
    reference: null, cooking_method: 'unknown', oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false },
    extras: [], manual: null, manual_override: false,
  }, 'user');

  it('typed values + 1 tsp olive oil add the oil (manual entry supports prep fields)', () => {
    const item = applyEdit(typed(), editorSave(typed(), withOil('olive', 1, 'tsp')));
    assert.equal(item.calories, 288);
    const meal = saved(item);
    assert.deepEqual(savedMain(meal), shown(item));
    assert.equal(meal.items[0].base_source, 'user');
  });

  it('values scaled from a catalog density keep it as their reference', () => {
    const per100 = { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 };
    const item = fe.withReviewBase({
      food_name: 'Rice', grams: 180, ...fe.scalePer100(per100, 180), sugar: 0.2,
      reference: { name: 'Rice', source: 'catalog', per100: { ...per100, sugar: (0.2 * 100) / 180 } },
      oil: { type: 'none' }, extras: [],
    }, 'reference');
    const meal = saved(item);
    assert.deepEqual(savedMain(meal), shown(item));
    assert.equal(meal.items[0].nutrients.sugar, 0.2);
    assert.equal(meal.items[0].base_source, 'reference');
  });
});

describe('meal review parity: editing a logged meal', { skip }, () => {
  // Build the diary row the API returns for a saved item: stored totals + oil
  // columns + extras rows + `base` (what listFoodLogs attaches).
  function diaryRow(payloadItem) {
    const out = computeItem(payloadItem);
    const extras = out.extras.filter((e) => e.nutrients).map((e) => ({
      name: e.name, quantity: e.quantity, unit: e.unit, grams: e.grams, ...e.nutrients,
    }));
    const row = {
      id: 7, meal_id: 3, food_name: payloadItem.food_name, grams: payloadItem.grams, ...out.nutrients,
      cooking_method: out.cooking_method, oil_type: payloadItem.oil?.type ?? null, oil_grams: out.oil.grams,
      oil_included: out.oil.status === 'included' ? 1 : 0, estimate_source: out.base_source,
      manual_override: out.manual_override ? 1 : 0, extras,
    };
    return { ...row, base: baseFromStored(row, extras) };
  }

  const loggedWithOilAndSauce = () => diaryRow({
    food_name: 'Chicken breast', grams: 150, calories: 248, protein: 46.5, carbs: 0, fat: 5.4, sodium: 111, source: 'user',
    cooking_method: 'grilled', oil: { type: 'olive', quantity: 1, unit: 'tsp' },
    extras: [{ key: 'soy_sauce', quantity: 1, unit: 'tbsp' }],
  });

  it('opening the editor shows the saved numbers (nothing re-added)', () => {
    const row = loggedWithOilAndSauce();
    const draft = fe.recalcDraft(fe.toReviewDraft(row));
    assert.equal(Number(draft.calories), row.calories);
    assert.equal(Number(draft.fat), row.fat);
  });

  it('saving the editor unchanged keeps the saved numbers', () => {
    const row = loggedWithOilAndSauce();
    const patch = editorSave(row, (d) => d);
    assert.deepEqual(savedMain(saved(patch)), { calories: row.calories, protein: row.protein, carbs: row.carbs, fat: row.fat });
  });

  it('changing the oil amount replaces the old amount', () => {
    const row = loggedWithOilAndSauce();
    const patch = editorSave(row, (d) => ({ ...d, oil: { ...d.oil, quantity: '2', unit: 'tsp' } }));
    const meal = saved(patch);
    assert.equal(meal.items[0].nutrients.calories, row.calories + 40); // one more tsp ≈ 40 kcal
    assert.deepEqual(savedMain(meal), shown(patch));
  });

  it('removing the sauce takes exactly its share out', () => {
    const row = loggedWithOilAndSauce();
    const patch = editorSave(row, (d) => ({ ...d, extras: [] }));
    assert.equal(savedMain(saved(patch)).calories, row.calories - 8); // 1 tbsp soy sauce = 8 kcal
  });

  it('a manual override row stays as typed until recalculated', () => {
    const row = diaryRow({
      food_name: 'Pancit', grams: 300, calories: 450, protein: 18, carbs: 60, fat: 15, source: 'ai',
      oil: { type: 'palm', quantity: 1, unit: 'tbsp' }, manual: { calories: 520, protein: 18, carbs: 60, fat: 22 },
    });
    assert.equal(row.calories, 520);
    const unchanged = editorSave(row, (d) => d);
    assert.equal(savedMain(saved(unchanged)).calories, 520);
    // "Recalculate from ingredients": the override already held the oil.
    const recalced = editorSave(row, (d) => ({ ...d, manualEdited: false }));
    assert.equal(savedMain(saved(recalced)).calories, 520);
  });
});

describe('meal review parity: older manual logs (no meal group)', { skip }, () => {
  // A log saved before Meal Review existed has meal_id NULL. Editing it through
  // the review form adds oil/extras but keeps meal_id NULL — the diary must
  // still return its extras and base, or the next edit re-adds the oil and
  // drops the extras.
  const FoodLogRepo = require('../../src/repositories/FoodLogRepo');
  const MealRepo = require('../../src/repositories/MealRepo');
  const { listFoodLogs } = require('../../src/services/foodLogs.service');

  it('a legacy log edited with oil and sauce reopens with the saved numbers', async () => {
    const edited = computeItem({
      food_name: 'Tapsilog', grams: 350, calories: 600, protein: 35, carbs: 60, fat: 22, source: 'user',
      oil: { type: 'palm', quantity: 1, unit: 'tbsp' }, extras: [{ key: 'vinegar', quantity: 2, unit: 'tbsp' }],
    });
    const row = {
      id: 41, meal_id: null, food_name: 'Tapsilog', grams: 350, ...edited.nutrients,
      cooking_method: 'fried', oil_type: 'palm', oil_grams: edited.oil.grams, oil_included: 0,
      estimate_source: 'user', manual_override: 0,
    };
    const stored = edited.extras.map((e, i) => ({
      id: i + 1, food_log_id: 41, name: e.name, quantity: e.quantity, unit: e.unit, grams: e.grams, source: e.source, ...e.nutrients,
    }));

    const orig = { listPage: FoodLogRepo.listPage, countForUser: FoodLogRepo.countForUser, listExtrasFor: MealRepo.listExtrasFor };
    FoodLogRepo.listPage = async () => [row];
    FoodLogRepo.countForUser = async () => 1;
    MealRepo.listExtrasFor = async (ids) => stored.filter((e) => ids.map(Number).includes(e.food_log_id));
    let records;
    try {
      ({ records } = await listFoodLogs(1, 20, 0));
    } finally {
      Object.assign(FoodLogRepo, { listPage: orig.listPage, countForUser: orig.countForUser });
      MealRepo.listExtrasFor = orig.listExtrasFor;
    }

    const diaryRow = records[0];
    assert.equal(diaryRow.extras.length, 1, 'extras must come back for a legacy row');
    const patch = editorSave(diaryRow, (d) => d);
    const meal = saved(patch);
    assert.equal(meal.items[0].nutrients.calories, row.calories);
    assert.equal(meal.items[0].extras.length, 1);
  });
});

describe('meal review parity: reference tables', { skip }, () => {
  const ref = require('../../src/constants/cookingReference');
  it('client and server price every oil the same', () => {
    assert.deepEqual(Object.keys(fe.OILS).sort(), [...ref.OIL_TYPES].sort());
    for (const [key, oil] of Object.entries(ref.OILS)) {
      if (!oil.per100) continue;
      assert.deepEqual(fe.OILS[key].per100, oil.per100, key);
      assert.deepEqual(fe.OILS[key].units, oil.units, key);
    }
  });
  it('client and server price every extra ingredient the same', () => {
    assert.deepEqual(fe.EXTRA_REFERENCE, ref.EXTRA_REFERENCE);
  });
  it('client and server offer the same cooking methods, and every key fits the DB column', () => {
    assert.deepEqual(fe.COOKING_METHODS.map((m) => m.key), ref.COOKING_METHODS);
    for (const m of fe.COOKING_METHODS) assert.equal(m.label, ref.COOKING_METHOD_LABELS[m.key], m.key);
    for (const key of [...ref.COOKING_METHODS, ...ref.OIL_TYPES]) assert.ok(key.length <= 20, key); // VARCHAR(20)
  });
});

describe('meal review parity: own fat and used oil (panel request)', { skip }, () => {
  const liempo = (over = {}) => fe.withReviewBase({
    key: 'l', food_name: 'Pork liempo (pan-fried)', serving: '1 serving', grams: 150,
    calories: 520, protein: 25, carbs: 0, fat: 46, saturated_fat: 17, monounsaturated_fat: 21, polyunsaturated_fat: 5,
    cooking_method: 'fried', oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false }, extras: [],
    selected: true, ai_estimate: { calories: 520, protein: 25, carbs: 0, fat: 46 }, ...over,
  }, 'ai');
  const pick = (entry, type, amountKey) => ({
    ...entry,
    dirty: true,
    draft: fe.recalcDraft({ ...entry.draft, oil: { ...entry.draft.oil, type, ...(amountKey ? flow.oilAmountPatch(amountKey, entry.draft.oil) : {}) } }),
  });

  it('own fat only adds nothing — even with a leftover amount — and says why', () => {
    const item = flow.entryToItem(pick(pick(flow.toEntry(liempo()), 'palm', 'tsp-1'), 'own_fat'));
    const meal = saved(item);
    assert.equal(item.calories, 520);
    assert.equal(meal.totals.calories, 520);
    assert.equal(meal.items[0].oil.status, 'own_fat');
    assert.equal(meal.items[0].oil.grams, null);
    assert.equal(meal.totals.saturated_fat, 17); // the food's own fat, unchanged
    assert.equal(flow.describeOil(item.oil).text, 'Cooked in its own fat – no oil added');
    assert.deepEqual(flow.estimateWarnings([item]), []);
  });

  it('own fat: a logged row reopens and re-saves with the same numbers', () => {
    const item = flow.entryToItem(pick(flow.toEntry(liempo()), 'own_fat'));
    const stored = saved(item).items[0];
    const row = {
      id: 3, meal_id: 1, food_name: stored.food_name, grams: stored.grams, serving: item.serving, ...stored.nutrients,
      cooking_method: 'fried', oil_type: 'own_fat', oil_grams: null, oil_included: 0, estimate_source: 'ai', manual_override: 0, extras: [],
    };
    row.base = baseFromStored(row, []);
    const reopened = flow.entryToItem(flow.toEntry({ ...row, key: 'log-3', selected: true, reviewed: true }));
    assert.equal(reopened.oil.type, 'own_fat');
    assert.equal(saved(reopened).totals.calories, 520);
  });

  it('used oil counts like fresh oil (9 kcal/g); its fat types become unknown, not zero', () => {
    const fish = liempo({ food_name: 'Fried galunggong', calories: 250, protein: 30, carbs: 0, fat: 14, saturated_fat: 4, monounsaturated_fat: 5, polyunsaturated_fat: 3 });
    const reused = flow.entryToItem(pick(flow.toEntry(fish), 'reused', 'tsp-1'));
    const palm = flow.entryToItem(pick(flow.toEntry(fish), 'palm', 'tsp-1'));
    const meal = saved(reused);
    assert.equal(reused.calories, 290); // 250 + 4.5 g × 8.84
    assert.equal(meal.totals.calories, 290);
    assert.equal(saved(palm).totals.calories, 290); // same calories as fresh palm oil
    assert.equal(meal.items[0].oil.status, 'added');
    assert.equal(meal.items[0].nutrients.saturated_fat, null);
    assert.equal(flow.describeOil(reused.oil).text, 'Used / reused oil – 1 tsp (5 mL)');
    const notes = flow.estimateWarnings([reused]);
    assert.ok(notes.some((n) => /counted like fresh oil/.test(n)));
    assert.ok(notes.some((n) => /trans fats/.test(n)));
  });

  it('cooking method tips never change the numbers', () => {
    assert.match(flow.cookingTip('deep_fried', 'none'), /Own fat only/);
    assert.match(flow.cookingTip('deep_fried', 'palm'), /soaked up/);
    assert.equal(flow.cookingTip('fried', 'own_fat'), null);
    assert.match(flow.cookingTip('ginataan', 'none'), /coconut milk/);
    assert.equal(flow.cookingTip('grilled', 'none'), null);
    const fried = flow.entryToItem({ ...flow.toEntry(liempo()), dirty: true, draft: fe.recalcDraft({ ...flow.toEntry(liempo()).draft, cooking_method: 'deep_fried' }) });
    assert.equal(fried.cooking_method, 'deep_fried');
    assert.equal(saved(fried).totals.calories, 520);
    assert.equal(saved(fried).items[0].cooking_method, 'deep_fried');
  });
});

describe('meal review parity: the Review & Adjust modal (Meal UI and Flow)', { skip }, () => {
  // Same steps as MealReviewModal: entry → form change → Update Estimate
  // (entryToItem) → Log Meal (reviewItemPayload → server).
  const change = (entry, fn) => ({ ...entry, dirty: true, ...fn(entry) });
  const oilPreset = (draft, type, key) => fe.recalcDraft({ ...draft, oil: { ...draft.oil, type, ...flow.oilAmountPatch(key, draft.oil) } });
  const photo = (over = {}) => fe.withReviewBase({
    key: 'p', food_name: 'Grilled Chicken with Rice', serving: '1 plate', grams: 300,
    calories: 459, protein: 36.8, carbs: 56.4, fat: 8.5, sugar: 1, sodium: 400,
    cooking_method: 'unknown', oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false }, extras: [],
    selected: true, ai_estimate: { calories: 459, protein: 36.8, carbs: 56.4, fat: 8.5 }, ...over,
  }, 'ai');
  const logged = (...items) => saved(...items.filter((it) => it.selected !== false));

  it('the image example: grilled, olive oil 1 tsp — estimate = saved', () => {
    const entry = change(flow.toEntry(photo()), (e) => ({ draft: oilPreset({ ...e.draft, cooking_method: 'grilled' }, 'olive', 'tsp-1') }));
    const item = flow.entryToItem(entry);
    const meal = logged(item);
    assert.equal(flow.summarize([item]).calories, meal.totals.calories);
    assert.equal(meal.totals.calories, 499); // 459 + 1 tsp olive (4.5 g → 40)
    assert.equal(meal.items[0].ai_estimate?.calories ?? 459, 459);
  });

  it('1.5 servings + cheese checkbox — estimate = saved', () => {
    const entry = flow.toEntry(photo());
    const serving = { ...entry.serving, qty: '1.5' };
    const next = change(entry, (e) => ({
      serving,
      draft: fe.recalcDraft({ ...e.draft, grams: String(flow.servingGrams(serving)), extras: [flow.newAddon('cheese')] }),
    }));
    const item = flow.entryToItem(next);
    const meal = logged(item);
    assert.equal(flow.summarize([item]).calories, meal.totals.calories);
    assert.equal(meal.totals.calories, 689 + 81); // 1.5 × 459 + 1 slice cheese (20 g → 81)
  });

  it('manual entry: typed 248 + 1 tsp olive = 288 shown and saved', () => {
    const typed = fe.withReviewBase({
      key: 'm', food_name: 'Chicken breast', serving: '150 g', grams: 150, calories: 248, protein: 46.5, carbs: 0, fat: 5.4,
      sugar: null, sodium: null, oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false }, extras: [], selected: true,
    }, 'user');
    const item = flow.entryToItem(change(flow.toEntry(typed), (e) => ({ draft: oilPreset(e.draft, 'olive', 'tsp-1') })));
    assert.equal(item.calories, 288);
    assert.equal(logged(item).totals.calories, 288);
  });

  it('several foods, one removed — only the kept ones are logged', () => {
    const a = flow.entryToItem(flow.toEntry(photo()));
    const b = flow.entryToItem({ ...flow.toEntry(photo({ key: 'q', food_name: 'Iced tea', calories: 90, protein: 0, carbs: 22, fat: 0 })), selected: false });
    const meal = logged(a, b);
    assert.equal(meal.items.length, 1);
    assert.equal(flow.summarize([a, b]).calories, meal.totals.calories);
  });

  it('corrected piece count (3 → 2 pcs) — estimate = saved', () => {
    const entry = flow.toEntry(photo({ food_name: 'Empanada (3 pcs)', serving: '3 pcs', grams: 240, piece_count: 3, calories: 780, protein: 21, carbs: 84, fat: 39 }));
    const serving = { ...entry.serving, qty: '2' };
    const item = flow.entryToItem(change(entry, (e) => ({
      serving,
      draft: fe.recalcDraft({ ...e.draft, grams: String(flow.servingGrams(serving)), food_name: flow.renamePieceCount(e.draft.food_name, 3, 2) }),
    })));
    const meal = logged(item);
    assert.equal(meal.totals.calories, 520);
    assert.equal(flow.summarize([item]).calories, meal.totals.calories);
    assert.equal(meal.items[0].food_name, 'Empanada (2 pcs)');
  });

  it('closing and reopening keeps every adjustment', () => {
    let entry = change(flow.toEntry(photo()), (e) => ({ draft: oilPreset(e.draft, 'palm', 'tbsp-1') }));
    entry = change(entry, (e) => ({ draft: fe.recalcDraft({ ...e.draft, extras: [flow.newAddon('sauce')] }) }));
    const first = flow.entryToItem(entry);
    const reopened = flow.entryToItem(flow.toEntry(first));
    assert.deepEqual(shown(reopened), shown(first));
    assert.equal(logged(reopened).totals.calories, logged(first).totals.calories);
  });

  it('editing a logged row through the modal re-applies oil once', () => {
    const first = flow.entryToItem(change(flow.toEntry(photo()), (e) => ({ draft: oilPreset(e.draft, 'olive', 'tsp-1') })));
    const meal = logged(first);
    const stored = meal.items[0];
    const row = {
      id: 9, meal_id: 1, food_name: stored.food_name, grams: stored.grams, serving: first.serving,
      ...stored.nutrients, cooking_method: stored.cooking_method, oil_type: 'olive', oil_grams: stored.oil.grams, oil_included: 0,
      estimate_source: 'ai', manual_override: 0, extras: [],
    };
    row.base = baseFromStored(row, []);
    const unchanged = flow.entryToItem(flow.toEntry({ ...row, key: 'log-9', selected: true, reviewed: true }));
    assert.equal(unchanged.calories, row.calories);
    assert.equal(logged(unchanged).totals.calories, row.calories);
  });
});
