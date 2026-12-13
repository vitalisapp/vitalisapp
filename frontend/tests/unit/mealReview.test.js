// Meal Review client preview — must match the server's example numbers.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeItem, computeExtra, mealTotals, toReviewDraft, recalcDraft, draftToReviewItem, reviewItemPayload } from '../../src/lib/mealReview.js';

const chicken = { name: 'Chicken breast', per100: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sugar: 0, sodium: 74 } };
const base = { reference: chicken, grams: 150 };

describe('mealReview (client preview)', () => {
  it('matches 150 g chicken + 1 tsp olive oil', () => {
    const out = computeItem({ grams: 150, oil: { type: 'olive', quantity: 1, unit: 'tsp' } }, base);
    assert.equal(out.nutrients.calories, 288);
    assert.equal(out.nutrients.protein, 46.5);
    assert.equal(out.nutrients.fat, 9.9);
    assert.equal(out.kcal_from_oil, 40);
  });

  it('does not double count oil already in the reference', () => {
    const out = computeItem({ grams: 150, oil: { type: 'olive', quantity: 1, unit: 'tsp', included: true } }, base);
    assert.equal(out.nutrients.calories, 248);
    assert.ok(out.warnings.includes('oil_included_in_reference'));
  });

  it('flags an unknown oil amount without adding calories', () => {
    const out = computeItem({ grams: 150, oil: { type: 'unknown' } }, base);
    assert.equal(out.nutrients.calories, 248);
    assert.equal(out.oil.status, 'unknown');
    assert.ok(out.warnings.includes('oil_unknown'));
  });

  it('counts a known amount of an unknown oil type as generic oil', () => {
    const out = computeItem({ grams: 150, oil: { type: 'unknown', quantity: 1, unit: 'tbsp' } }, base);
    assert.equal(out.nutrients.calories, 367);
    assert.equal(out.oil.status, 'estimated');
    assert.ok(out.warnings.includes('oil_type_unknown'));
  });

  it('converts a household unit for an extra', () => {
    const extra = computeExtra({ key: 'soy_sauce', quantity: 1, unit: 'tbsp' });
    assert.equal(extra.grams, 15);
    assert.equal(extra.nutrients.calories, 8);
    assert.equal(extra.nutrients.sodium, 824);
  });

  it('marks an unweighable extra as unresolved', () => {
    const extra = computeExtra({ name: 'Mystery sauce', unit: 'cup' });
    assert.equal(extra.status, 'unresolved');
  });

  it('sums a two-item meal', () => {
    const a = computeItem({ grams: 150, oil: { type: 'none' } }, base);
    const b = computeItem({ grams: 150, oil: { type: 'none' } }, { reference: { per100: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 } }, grams: 150 });
    const totals = mealTotals([
      { ...a.nutrients },
      { ...b.nutrients },
    ]);
    assert.equal(totals.calories, 443);
  });

  it('reviewItemPayload sends the review payload (oil type/quantity/unit kept)', () => {
    const out = reviewItemPayload({
      food_name: 'Chicken breast',
      grams: 150,
      reference: chicken,
      oil: { type: 'olive', quantity: 1, unit: 'tsp' },
    });
    assert.equal(out.grams, 150);
    assert.equal(out.cooking_method, 'unknown');
    assert.equal(out.oil.type, 'olive');
    assert.equal(out.oil.quantity, 1);
    assert.equal(out.oil.unit, 'tsp');
    assert.equal(out.oil.included, false);
  });

  it('toReviewDraft reads snake_case oil fields from a diary row', () => {
    const draft = toReviewDraft({
      food_name: 'Rice',
      grams: 200,
      oil_type: 'olive',
      oil_grams: 4.5,
      oil_included: 0,
      cooking_method: 'boiled',
    });
    assert.equal(draft.oil.type, 'olive');
    // A stored amount reopens as editable grams, so a new amount is not
    // shadowed by a hidden grams value.
    assert.equal(draft.oil.quantity, '4.5');
    assert.equal(draft.oil.unit, 'g');
    assert.equal(draft.oil.grams, '');
    assert.equal(draft.oil.included, false);
    assert.equal(draft.cooking_method, 'boiled');
  });

  it('a new oil amount typed in the editor is the one that counts', () => {
    const draft = toReviewDraft({ food_name: 'Rice', grams: 200, calories: 300, oil_type: 'olive', oil_grams: 4.5 });
    const changed = recalcDraft({ ...draft, oil: { ...draft.oil, quantity: '1', unit: 'tbsp' } });
    const payload = draftToReviewItem(changed);
    assert.equal(payload.oil.quantity, 1);
    assert.equal(payload.oil.unit, 'tbsp');
    assert.equal(payload.oil.grams, undefined);
  });

  it('keeps the photo estimate until the weight changes, then uses the matched reference', () => {
    const scanned = { food_name: 'Chicken adobo', grams: 150, calories: 400, protein: 30, carbs: 3, fat: 29, reference: chicken, base_values: { calories: 400, protein: 30, carbs: 3, fat: 29 }, base_source: 'ai' };
    const same = draftToReviewItem(toReviewDraft(scanned));
    assert.equal(same.calories, 400);
    assert.equal(same.source, 'ai');
    assert.equal(same.reference, null); // the server must not rescale the estimate

    const heavier = draftToReviewItem({ ...toReviewDraft(scanned), grams: '200' });
    assert.equal(heavier.calories, 330); // 165 kcal/100 g × 200 g
    assert.equal(heavier.source, 'reference');
    assert.equal(heavier.reference.name, 'Chicken breast');
  });
});
