// Meal Review & Adjustment — calculation rules (no DB, no AI).
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { computeItem, computeMeal, baseFromStored } = require('../../src/utils/mealCalc');

// 150 g cooked chicken breast, plain (USDA-style per 100 g) + 1 tsp olive oil.
// The guide's illustrative numbers: 288 kcal | P 46.5 | C 0 | F 9.9.
const CHICKEN = { name: 'Chicken breast', per100: { calories: 165, protein: 31, carbs: 0, fat: 3.6, sugar: 0, sodium: 74 } };

function chickenItem(overrides = {}) {
  return {
    food_name: 'Chicken breast',
    grams: 150,
    reference: CHICKEN,
    cooking_method: 'grilled',
    oil: { type: 'olive', quantity: 1, unit: 'tsp' },
    ...overrides,
  };
}

describe('meal review: oil', () => {
  it('matches the guide example (150 g chicken + 1 tsp olive oil)', () => {
    const out = computeItem(chickenItem());
    assert.equal(out.nutrients.calories, 288);
    assert.equal(out.nutrients.protein, 46.5);
    assert.equal(out.nutrients.carbs, 0);
    assert.equal(out.nutrients.fat, 9.9);
    assert.equal(out.oil.status, 'added');
    assert.equal(out.kcal_from_oil, 40);
  });

  it('does not add oil already counted in the reference', () => {
    const out = computeItem(chickenItem({ oil: { type: 'olive', quantity: 1, unit: 'tsp', included: true } }));
    assert.equal(out.oil.status, 'included');
    assert.equal(out.nutrients.calories, 248);
    assert.ok(out.warnings.includes('oil_included_in_reference'));
  });

  it('adds nothing for "no added oil"', () => {
    const out = computeItem(chickenItem({ oil: { type: 'none' } }));
    assert.equal(out.oil.status, 'none');
    assert.equal(out.nutrients.calories, 248);
  });

  it('leaves an unknown oil amount out but flags it instead of counting zero', () => {
    const out = computeItem(chickenItem({ oil: { type: 'unknown' } }));
    assert.equal(out.oil.status, 'unknown');
    assert.equal(out.nutrients.calories, 248); // base only — not 248 + 0 pretending it is exact
    assert.ok(out.warnings.includes('oil_unknown'));
  });

  it('counts a known amount of an unknown oil type as generic oil, flagged', () => {
    // 1 tbsp = 13.5 g @ 884 kcal/100 g = 119 kcal; oils are all ~9 kcal/g.
    const out = computeItem(chickenItem({ oil: { type: 'unknown', quantity: 1, unit: 'tbsp' } }));
    assert.equal(out.oil.status, 'estimated');
    assert.equal(out.nutrients.calories, 367);
    assert.ok(out.warnings.includes('oil_type_unknown'));
    assert.ok(!out.warnings.includes('oil_unknown'));
  });

  it('keeps the amount of oil already in the reference without adding it', () => {
    const out = computeItem(chickenItem({ oil: { type: 'olive', quantity: 1, unit: 'tsp', included: true } }));
    assert.equal(out.oil.grams, 4.5);
    assert.equal(out.kcal_from_oil, 0);
  });

  it('treats a picked oil with no amount as unknown', () => {
    const out = computeItem(chickenItem({ oil: { type: 'canola' } }));
    assert.equal(out.oil.status, 'unknown');
    assert.ok(out.warnings.includes('oil_unknown'));
  });

  it('uses butter reference values when butter is the fat', () => {
    const out = computeItem(chickenItem({ oil: { type: 'butter', quantity: 1, unit: 'tbsp' } }));
    // 14.2 g butter @ 717 kcal/100 g = ~102 kcal
    assert.equal(out.nutrients.calories, 350);
    assert.equal(out.nutrients.fat, 16.9); // 5.4 + 11.5, rounded to 1 dp
  });
});

describe('meal review: extras', () => {
  it('converts household units and adds their nutrients', () => {
    const out = computeItem(chickenItem({ oil: { type: 'none' }, extras: [{ key: 'soy_sauce', quantity: 1, unit: 'tbsp' }] }));
    // 15 g soy sauce = 8 kcal, 1.2 g protein, 0.7 g carbs, 824 mg sodium
    assert.equal(out.nutrients.calories, 256);
    assert.equal(out.nutrients.sodium, 935); // 74*1.5 = 111 base + 824
    assert.equal(out.extras[0].status, 'added');
    assert.equal(out.extras[0].source, 'reference');
  });

  it('accepts a custom AI density for a free-typed extra', () => {
    const out = computeItem(chickenItem({
      oil: { type: 'none' },
      extras: [{ name: 'Garlic butter sauce', grams: 10, per100: { calories: 400, protein: 0, carbs: 2, fat: 44 } }],
    }));
    assert.equal(out.nutrients.calories, 288);
    assert.equal(out.extras[0].source, 'manual');
  });

  it('never silently drops an extra it cannot weigh', () => {
    const out = computeItem(chickenItem({ oil: { type: 'none' }, extras: [{ name: 'Mystery sauce', unit: 'cup' }] }));
    assert.equal(out.extras[0].status, 'unresolved');
    assert.ok(out.warnings.some((w) => w.startsWith('extra_unresolved:')));
    assert.equal(out.incomplete, true);
  });

  it('keeps a nutrient unknown when one contributor is unknown', () => {
    const out = computeItem(chickenItem({
      oil: { type: 'none' },
      extras: [{ name: 'Cheese', grams: 20, per100: { calories: 403, protein: 24.9, carbs: 1.3, fat: 33.1, sodium: null } }],
    }));
    assert.equal(out.nutrients.sodium, null);
  });
});

describe('meal review: overrides and totals', () => {
  it('uses the user manual values instead of the reference', () => {
    const out = computeItem(chickenItem({ manual: { calories: 300, protein: 40, carbs: 2, fat: 12 }, oil: { type: 'none' } }));
    assert.equal(out.nutrients.calories, 300);
    assert.equal(out.manual_override, true);
    assert.equal(out.base_source, 'manual');
  });

  it('sums multiple items and counts unknown oil once', () => {
    const meal = computeMeal([
      chickenItem({ oil: { type: 'unknown' } }),
      { food_name: 'Rice', grams: 150, reference: { per100: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3 } }, oil: { type: 'none' } },
    ]);
    assert.equal(meal.items.length, 2);
    assert.equal(meal.totals.calories, 443); // 248 + 195
    assert.equal(meal.unknown_oil_items, 1);
    assert.ok(meal.warnings.includes('oil_unknown'));
  });

  it('includes items with no nutrition as incomplete instead of zeroing them', () => {
    const out = computeItem({ food_name: 'Mystery dish', cooking_method: 'other' });
    assert.equal(out.nutrients, null);
    assert.equal(out.incomplete, true);
    assert.ok(out.warnings.includes('missing_nutrition'));
  });
});

describe('meal review: base values (no reference)', () => {
  // A photo estimate with no matched reference: top-level values are the food
  // itself, and the server adds oil and extras to it exactly once.
  const photoItem = (overrides = {}) => ({
    food_name: 'Fried chicken', grams: 250, calories: 500, protein: 40, carbs: 10, fat: 30,
    source: 'ai', oil: { type: 'none' }, ...overrides,
  });

  it('adds oil once to the photo estimate', () => {
    const out = computeItem(photoItem({ oil: { type: 'olive', quantity: 1, unit: 'tbsp' } }));
    assert.equal(out.nutrients.calories, 619); // 500 + 119
    assert.equal(out.base_source, 'ai');
  });

  it('labels values the user typed as their own', () => {
    const out = computeItem(photoItem({ source: 'user' }));
    assert.equal(out.base_source, 'user');
  });

  it('ignores an unknown provenance label', () => {
    const out = computeItem(photoItem({ source: 'lab-verified' }));
    assert.equal(out.base_source, 'ai');
  });

  it('records the entered amount of each extra so an edit can show it again', () => {
    const out = computeItem(photoItem({ extras: [{ key: 'soy_sauce', quantity: 2, unit: 'tsp' }, { name: 'Cheese', grams: 20 }] }));
    assert.deepEqual([out.extras[0].quantity, out.extras[0].unit, out.extras[0].grams], [2, 'tsp', 10]);
    assert.deepEqual([out.extras[1].quantity, out.extras[1].unit, out.extras[1].grams], [20, 'g', 20]);
  });
});

describe('meal review: editing a stored item', () => {
  // What the save path stores: totals on the row, oil columns, extras rows.
  function storedRow(item) {
    const out = computeItem(item);
    const row = {
      ...out.nutrients,
      oil_type: item.oil?.type ?? null,
      oil_grams: out.oil.grams,
      oil_included: out.oil.status === 'included' ? 1 : 0,
    };
    const extras = out.extras.filter((e) => e.nutrients).map((e) => ({ grams: e.grams, ...e.nutrients }));
    return { row, extras, out };
  }

  it('recovers the base, so re-applying oil and extras gives the stored total', () => {
    const { row, extras, out } = storedRow(chickenItem({
      oil: { type: 'olive', quantity: 1, unit: 'tsp' },
      extras: [{ key: 'soy_sauce', quantity: 1, unit: 'tbsp' }],
    }));
    const base = baseFromStored(row, extras);
    assert.equal(base.calories, 248);
    assert.equal(base.protein, 46.5);
    assert.equal(base.fat, 5.4);

    // Saving the edit form unchanged must not move the numbers.
    const again = computeItem({
      food_name: 'Chicken breast', grams: 150, ...base,
      oil: { type: 'olive', grams: row.oil_grams },
      extras: [{ key: 'soy_sauce', grams: 15 }],
    });
    assert.equal(again.nutrients.calories, out.nutrients.calories);
    assert.equal(again.nutrients.fat, out.nutrients.fat);
    assert.equal(again.nutrients.sodium, out.nutrients.sodium);
  });

  it('subtracts nothing for oil already in the reference', () => {
    const { row, extras } = storedRow(chickenItem({ oil: { type: 'olive', quantity: 1, unit: 'tsp', included: true } }));
    assert.equal(baseFromStored(row, extras).calories, 248);
  });

  it('never returns a negative base', () => {
    const base = baseFromStored({ calories: 10, protein: 0, carbs: 0, fat: 1, oil_type: 'olive', oil_grams: 13.5 }, []);
    assert.equal(base.calories, 0);
    assert.equal(base.fat, 0);
  });

  it('treats a legacy row with no oil or extras as its own base', () => {
    const base = baseFromStored({ calories: 300, protein: 20, carbs: 30, fat: 10, sugar: null }, []);
    assert.deepEqual([base.calories, base.protein, base.carbs, base.fat, base.sugar], [300, 20, 30, 10, null]);
  });
});
