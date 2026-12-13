// Meal Review flow ("Meal UI and Flow"): the simple form controls — serving
// size, oil amount dropdown, ingredient checkboxes — must map onto the same
// review maths the server uses, and the estimate screen must describe it
// honestly (unknown ≠ zero).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { EXTRA_REFERENCE, OIL_TYPES, computeOil, recalcDraft, reviewItemPayload, withReviewBase } from '../../src/lib/mealReview.js';
import {
  ADDON_GROUPS, addonGroupOf, cookingTip, describeOil, describeServing, entryToItem, estimateWarnings,
  mealTitle, newAddon, oilAmountKey, oilAmountPatch, renamePieceCount, servingGrams, servingLabel, servingStateOf,
  summarize, switchServingUnit, toEntry, unitsForExtra,
} from '../../src/lib/mealReviewFlow.js';

const photoItem = (over = {}) => withReviewBase({
  key: 'a',
  food_name: 'Grilled Chicken with Rice',
  serving: '1 plate',
  grams: 300,
  calories: 459, protein: 36.8, carbs: 56.4, fat: 8.5,
  sugar: 1, sodium: 400,
  cooking_method: 'unknown',
  oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false },
  extras: [],
  selected: true,
  ai_estimate: { calories: 459, protein: 36.8, carbs: 56.4, fat: 8.5 },
  ...over,
}, 'ai');

// Apply a form change the way the modal does: patch the entry, recalc, convert.
const edit = (entry, fn) => ({ ...entry, dirty: true, ...fn(entry) });

describe('serving size', () => {
  it('starts at 1 serving of the detected weight', () => {
    const s = servingStateOf(photoItem());
    assert.deepEqual(s, { qty: '1', unit: 'serving', grams: 300, pieceGrams: null });
    assert.equal(servingGrams(s), 300);
    assert.equal(servingGrams({ ...s, qty: '1.5' }), 450);
  });

  it('switches unit without changing the weight', () => {
    const s = { qty: '1.5', unit: 'serving', grams: 300 };
    assert.deepEqual(switchServingUnit(s, 'g'), { qty: '450', unit: 'g', grams: 300 });
    assert.deepEqual(switchServingUnit({ qty: '150', unit: 'g', grams: 300 }, 'serving'), { qty: '0.5', unit: 'serving', grams: 300 });
  });

  it('an item with no weight can only be entered in grams', () => {
    const s = servingStateOf(photoItem({ grams: null }));
    assert.equal(s.unit, 'g');
    assert.equal(s.qty, '');
    assert.equal(servingGrams(s), null);
    assert.deepEqual(switchServingUnit(s, 'serving'), s);
  });

  it('labels the diary serving', () => {
    assert.equal(servingLabel({ qty: '1', unit: 'serving', grams: 300 }, '1 plate'), '1 plate');
    assert.equal(servingLabel({ qty: '2', unit: 'serving', grams: 300 }, '1 plate'), '2 servings');
    assert.equal(servingLabel({ qty: '180', unit: 'g', grams: 300 }), '180 g');
  });

  it('1.5 servings scales the photo estimate and reopens as 1.5 servings', () => {
    const entry = toEntry(photoItem());
    const serving = { ...entry.serving, qty: '1.5' };
    const grams = servingGrams(serving);
    const next = edit(entry, (e) => ({ serving, draft: recalcDraft({ ...e.draft, grams: String(grams) }) }));
    const item = entryToItem(next);
    assert.equal(item.grams, 450);
    assert.equal(item.calories, 689); // 459 × 1.5 = 688.5 → 689 (Math.round)
    assert.equal(item.serving, '1.5 servings');
    assert.deepEqual(servingStateOf(item), { qty: '1.5', unit: 'serving', grams: 300, pieceGrams: null });
    assert.equal(describeServing(item), '1.5 servings (≈ 450 g)');
  });
});

describe('oil amount dropdown', () => {
  it('maps presets, custom amounts and "not sure"', () => {
    assert.equal(oilAmountKey({ type: 'olive', quantity: '1', unit: 'tsp' }), 'tsp-1');
    assert.equal(oilAmountKey({ type: 'olive', quantity: '1', unit: 'tbsp' }), 'tbsp-1');
    assert.equal(oilAmountKey({ type: 'olive', quantity: '1.5', unit: 'tsp' }), 'custom');
    assert.equal(oilAmountKey({ type: 'olive', quantity: '', grams: '4.5' }), 'custom');
    assert.equal(oilAmountKey({ type: 'olive', quantity: '' }), 'unknown');
    assert.deepEqual(oilAmountPatch('tbsp-2', {}), { quantity: '2', unit: 'tbsp', grams: '' });
    assert.deepEqual(oilAmountPatch('unknown', {}), { quantity: '', grams: '' });
  });

  it('describes the oil for the estimate screen', () => {
    assert.equal(describeOil({ type: 'olive', quantity: '1', unit: 'tsp' }).text, 'Olive oil – 1 tsp (5 mL)');
    assert.equal(describeOil({ type: 'none' }).text, 'No added oil');
    const unknown = describeOil({ type: 'olive', quantity: '' });
    assert.equal(unknown.status, 'unknown');
    assert.match(unknown.text, /not counted/);
    assert.match(describeOil({ type: 'olive', quantity: '1', unit: 'tsp', included: true }).text, /already in the estimate/);
  });
});

describe('additional ingredients', () => {
  it('each checkbox adds a counted ingredient of its group', () => {
    for (const group of ['sauce', 'cheese', 'butter']) {
      const extra = newAddon(group);
      assert.equal(addonGroupOf(extra), group);
      assert.ok(extra.per100, `${group} has a reference`);
      assert.ok(unitsForExtra(extra).includes(extra.unit));
    }
    const other = newAddon('other');
    assert.equal(other.key, '');
    assert.equal(addonGroupOf(other), 'other');
  });

  it('groups only use references the server also knows', () => {
    for (const group of ADDON_GROUPS) {
      for (const ref of group.refs) assert.ok(EXTRA_REFERENCE.includes(ref));
    }
    assert.equal(ADDON_GROUPS.find((g) => g.key === 'butter').refs[0].key, 'butter');
  });

  it('a diary extra reopens under its checkbox', () => {
    assert.equal(addonGroupOf({ key: 'soy_sauce' }), 'sauce');
    assert.equal(addonGroupOf({ name: 'Cheese' }), 'cheese');
    assert.equal(addonGroupOf({ name: 'Caesar dressing', group: 'sauce' }), 'sauce');
    assert.equal(addonGroupOf({ name: 'Caesar dressing' }), 'other');
  });
});

describe('guide example through the form: chicken + 1 tsp olive oil', () => {
  it('the estimate shown is what the payload adds up to', () => {
    // Typed values (manual entry) 248 kcal for 150 g; + 1 tsp olive oil (40 kcal).
    const typed = withReviewBase({
      key: 'm', food_name: 'Chicken breast', serving: '150 g', grams: 150,
      calories: 248, protein: 46.5, carbs: 0, fat: 5.4, sugar: null, sodium: null,
      oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false }, extras: [], selected: true,
    }, 'user');
    const entry = toEntry(typed);
    const next = edit(entry, (e) => ({
      draft: recalcDraft({ ...e.draft, cooking_method: 'grilled', oil: { ...e.draft.oil, type: 'olive', ...oilAmountPatch('tsp-1', e.draft.oil) } }),
    }));
    const item = entryToItem(next);
    assert.equal(item.calories, 288);
    assert.equal(summarize([item]).calories, 288);
    const payload = reviewItemPayload(item);
    // The payload carries the BASE (248); the server adds the oil once.
    assert.equal(payload.calories, 248);
    assert.equal(payload.oil.type, 'olive');
    assert.equal(payload.oil.quantity, 1);
    assert.equal(payload.oil.unit, 'tsp');
  });
});

describe('entries', () => {
  it('keeps the original AI estimate and marks visited/edited', () => {
    const entry = { ...toEntry(photoItem()), visited: true };
    const item = entryToItem(entry);
    assert.deepEqual(item.ai_estimate, { calories: 459, protein: 36.8, carbs: 56.4, fat: 8.5 });
    assert.equal(item.reviewed, true);
    assert.equal(item.corrected, false);
    assert.equal(item.calories, 459);
  });

  it('a removed item is not counted', () => {
    const a = entryToItem(toEntry(photoItem()));
    const b = entryToItem({ ...toEntry(photoItem({ key: 'b', food_name: 'Iced tea', calories: 90, carbs: 22, protein: 0, fat: 0 })), selected: false });
    assert.equal(summarize([a, b]).calories, 459);
    assert.equal(mealTitle([a, b]), 'Grilled Chicken with Rice');
  });

  it('a renamed dish drops the matched reference', () => {
    const ref = { name: 'Chicken inasal', per100: { calories: 190, protein: 25, carbs: 0, fat: 9 } };
    const entry = toEntry(photoItem({ reference: ref }));
    const renamed = edit(entry, (e) => ({ draft: { ...e.draft, food_name: 'Fried chicken' } }));
    assert.equal(entryToItem(renamed).reference, null);
    assert.equal(entryToItem(entry).reference?.name, 'Chicken inasal');
  });
});

describe('estimate warnings (unknown is never zero)', () => {
  it('flags oil without an amount and uncountable ingredients', () => {
    const item = entryToItem(toEntry(photoItem({
      oil: { type: 'palm', quantity: '', unit: 'tsp', grams: null, included: false },
      extras: [{ key: '', name: 'Mystery sauce', quantity: '1', unit: 'tbsp' }],
    })));
    const warnings = estimateWarnings([item]);
    assert.ok(warnings.some((w) => /oil amount not sure/.test(w)));
    assert.ok(warnings.some((w) => /Mystery sauce could not be counted/.test(w)));
  });

  it('says nothing when everything is counted', () => {
    const item = entryToItem(toEntry(photoItem({
      oil: { type: 'olive', quantity: '1', unit: 'tsp', grams: null, included: false },
      extras: [newAddon('cheese')],
    })));
    assert.deepEqual(estimateWarnings([item]), []);
  });
});

describe('counted pieces (the photo said 3, there are 2)', () => {
  const pieces = () => withReviewBase({
    key: 'e', food_name: 'Empanada (3 pcs)', serving: '3 pcs', grams: 240, piece_count: 3,
    calories: 780, protein: 21, carbs: 84, fat: 39, sugar: 6, sodium: 900,
    oil: { type: 'none', quantity: '', unit: 'tsp', grams: null, included: false }, extras: [], selected: true,
  }, 'ai');

  it('opens as pieces with the weight of one piece', () => {
    const s = servingStateOf(pieces());
    assert.deepEqual(s, { qty: '3', unit: 'piece', grams: 240, pieceGrams: 80 });
    assert.equal(describeServing(pieces()), '3 pcs (≈ 240 g)');
  });

  it('2 pcs → two thirds of the estimate, name and serving follow', () => {
    const entry = toEntry(pieces());
    const serving = { ...entry.serving, qty: '2' };
    const next = edit(entry, (e) => ({
      serving,
      draft: recalcDraft({ ...e.draft, grams: String(servingGrams(serving)), food_name: renamePieceCount(e.draft.food_name, 3, 2) }),
    }));
    const item = entryToItem(next);
    assert.equal(item.grams, 160);
    assert.equal(item.calories, 520);
    assert.equal(item.food_name, 'Empanada (2 pcs)');
    assert.equal(item.serving, '2 pcs');
    assert.equal(item.piece_count, 2);
    // Reopens as 2 pcs of the same piece weight.
    assert.deepEqual(servingStateOf(item), { qty: '2', unit: 'piece', grams: 240, pieceGrams: 80 });
  });

  it('switches between pieces, servings and grams without changing the weight', () => {
    const s = servingStateOf(pieces());
    assert.equal(switchServingUnit(s, 'g').qty, '240');
    assert.equal(switchServingUnit(s, 'serving').qty, '1');
    assert.equal(switchServingUnit({ ...s, unit: 'g', qty: '160' }, 'piece').qty, '2');
  });

  it('renames only a matching count', () => {
    assert.equal(renamePieceCount('Pork BBQ (2 sticks)', 2, 1), 'Pork BBQ (1 stick)');
    assert.equal(renamePieceCount('Lumpia 10 pieces', 10, 8), 'Lumpia 8 pieces');
    assert.equal(renamePieceCount('Empanada (3 pcs)', 4, 2), 'Empanada (3 pcs)');
    assert.equal(renamePieceCount('Kanin', 1, 2), 'Kanin');
  });
});

describe('own fat and used oil (panel request)', () => {
  it('own fat only: nothing added, no amount needed, no warning', () => {
    const oil = { type: 'own_fat', quantity: '1', unit: 'tsp' };
    assert.deepEqual(computeOil(oil), { nutrients: null, grams: null, status: 'own_fat' });
    assert.equal(describeOil(oil).text, 'Cooked in its own fat – no oil added');
    const item = entryToItem({ ...toEntry(photoItem()), dirty: true, draft: recalcDraft({ ...toEntry(photoItem()).draft, oil }) });
    assert.equal(item.calories, 459);
    assert.deepEqual(estimateWarnings([item]), []);
  });

  it('used oil: same calories as fresh oil, fat types unknown, with a health note', () => {
    const oil = { type: 'reused', quantity: '1', unit: 'tsp' };
    const out = computeOil(oil);
    assert.equal(out.status, 'added');
    assert.equal(out.nutrients.calories, computeOil({ type: 'palm', quantity: '1', unit: 'tsp' }).nutrients.calories);
    assert.equal(out.nutrients.saturated_fat, null);
    const item = entryToItem({ ...toEntry(photoItem()), dirty: true, draft: recalcDraft({ ...toEntry(photoItem()).draft, oil }) });
    assert.equal(item.calories, 499);
    assert.equal(estimateWarnings([item]).length, 2);
  });

  it('the dropdown lists them next to None and before Other', () => {
    assert.deepEqual(OIL_TYPES.slice(0, 2), ['none', 'own_fat']);
    assert.ok(OIL_TYPES.indexOf('reused') < OIL_TYPES.indexOf('other'));
  });

  it('cooking-method tips point to the field that changes the numbers', () => {
    assert.match(cookingTip('sauteed', 'none'), /Cooking oil/);
    assert.match(cookingTip('deep_fried', 'reused'), /soaked up/);
    assert.equal(cookingTip('deep_fried', 'own_fat'), null);
    assert.equal(cookingTip('steamed', 'none'), null);
  });
});
