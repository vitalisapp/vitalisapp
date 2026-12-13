// Photo-to-Macro accuracy evaluation — the scoring must be right before any
// number from it goes into the paper. Synthetic scan results, no AI calls.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeEntry, matchFoods, scoreEntry, errorStats, summarize, toCsv, pctError,
} = require('../../scripts/lib/scanAccuracy');

const aiItem = (over = {}) => ({
  food_name: 'Chicken adobo',
  estimated_weight_g: 200,
  calories: 320,
  protein: 28,
  carbs: 8,
  fat: 18,
  ...over,
});

describe('manifest entries', () => {
  it('real value from a label (kcal) or FNRI per-100 g × weighed grams', () => {
    const e = normalizeEntry({
      file: 'a.jpg',
      foods: [
        { name: 'Chicken adobo', grams: 180, kcal: 300, source: 'label' },
        { name: 'Kanin', grams: 150, per100: { calories: 130, protein: 2.7, carbs: 28.2, fat: 0.3 }, source: 'FNRI' },
      ],
    });
    assert.deepEqual(e.errors, []);
    assert.equal(e.foods[0].truth.calories, 300);
    assert.equal(e.foods[1].truth.calories, 195);
    assert.equal(e.foods[1].truth.carbs, 42.3);
  });

  it('the old shape still loads, but its "real" value is the approximate reference', () => {
    const e = normalizeEntry({ file: 'b.jpg', expected: 'Pork adobo', grams: 160 });
    assert.equal(e.foods[0].approximate, true);
    assert.equal(e.foods[0].truth.calories, Math.round(253 * 1.6));
  });

  it('says what is missing instead of guessing', () => {
    const e = normalizeEntry({ file: 'c.jpg', foods: [{ name: 'Lumpia' }] });
    assert.equal(e.foods[0].truth, null);
    assert.ok(e.warnings.some((w) => /add the real value/.test(w)));
    assert.ok(e.warnings.some((w) => /no "grams"/.test(w)));
    assert.deepEqual(normalizeEntry({ foods: [] }).errors, ['missing "file"', 'no "foods" listed']);
  });
});

describe('matching what the AI listed to what was on the plate', () => {
  it('same dish by reference, by name, and via "Did you mean…"', () => {
    const foods = normalizeEntry({
      file: 'x.jpg',
      foods: [
        { name: 'Adobong manok', kcal: 300 },
        { name: 'Kanin', kcal: 200 },
        { name: 'Menudo', kcal: 250 },
      ],
    }).foods;
    const items = [
      aiItem({ food_name: 'Chicken adobo' }),
      aiItem({ food_name: 'Steamed white rice (1 cup)' }),
      aiItem({ food_name: 'Caldereta', alternatives: [{ name: 'Pork menudo' }] }),
      aiItem({ food_name: 'Atchara' }),
    ];
    const { foods: m, extras } = matchFoods(foods, items);
    assert.deepEqual(m.map((x) => x.match), ['top-1', 'top-1', 'alternative']);
    assert.deepEqual(extras, [3]);
  });

  it('different known dishes are not a match even when names overlap', () => {
    const foods = normalizeEntry({ file: 'x.jpg', foods: [{ name: 'Steamed rice', kcal: 200 }] }).foods;
    const { foods: m } = matchFoods(foods, [aiItem({ food_name: 'Garlic fried rice' })]);
    assert.equal(m[0].match, 'missed');
  });

  it('manifest aliases help an unusual name', () => {
    const foods = normalizeEntry({ file: 'x.jpg', foods: [{ name: 'Ulam ni lola', aliases: ['pork stew'], kcal: 300 }] }).foods;
    assert.equal(matchFoods(foods, [aiItem({ food_name: 'Pork stew' })]).foods[0].match, 'top-1');
  });
});

describe('scoring one photo', () => {
  const entry = normalizeEntry({
    file: 'empanada.jpg',
    foods: [{ name: 'Empanada', grams: 160, pieces: 2, kcal: 480, source: 'label' }],
  });

  it('AI only, then each what-if fix', () => {
    // The AI counted 3 pieces (240 g, 780 kcal) — there were 2 (160 g, 480 kcal).
    const r = scoreEntry(entry, { items: [aiItem({ food_name: 'Empanada (3 pcs)', estimated_weight_g: 240, calories: 780, piece_count: 3 })] });
    const f = r.foods[0];
    assert.equal(f.match, 'top-1');
    assert.equal(f.errors.grams_pct, 50);
    assert.equal(f.errors.kcal_pct, 62.5);
    assert.equal(f.scenarios.pieces_fixed, 520); // 780 × 2/3
    assert.equal(f.scenario_errors.pieces_fixed, 8.3);
    assert.equal(f.scenarios.weight_fixed, 520); // 780 ÷ 240 × 160
    assert.equal(r.meal.real_kcal, 480);
    assert.equal(r.meal.ai_kcal, 780);
    assert.equal(r.meal.kcal_pct, 62.5);
  });

  it('a missed food counts in the meal and is reported as not flagged', () => {
    const two = normalizeEntry({
      file: 'plate.jpg',
      foods: [{ name: 'Chicken adobo', grams: 200, kcal: 320 }, { name: 'Kanin', grams: 150, kcal: 195 }],
    });
    const r = scoreEntry(two, { items: [aiItem()] });
    assert.equal(r.foods[1].match, 'missed');
    assert.equal(r.foods[1].wrong_not_flagged, true);
    assert.equal(r.meal.kcal_pct, pctError(320, 515));
    const flagged = scoreEntry(two, { items: [aiItem({ low_confidence: true })] });
    assert.equal(flagged.foods[1].wrong_not_flagged, false);
  });

  it('the reference-table check is skipped when the "real" value is the table', () => {
    const old = normalizeEntry({ file: 'b.jpg', expected: 'Pork adobo', grams: 160 });
    const r = scoreEntry(old, { items: [aiItem({ food_name: 'Pork adobo', estimated_weight_g: 150, calories: 380 })] });
    assert.equal(r.foods[0].scenarios.reference_real_weight, null);
    assert.equal(r.meal.real_kcal, null);
  });
});

describe('summary figures', () => {
  it('mean, median, bias and hit rates', () => {
    const s = errorStats([10, -20, 30, null, -5]);
    assert.deepEqual(s, { n: 4, mape: 16.3, median: 15, bias: 3.8, within10: 2, within20: 3, within30: 4 });
    assert.deepEqual(errorStats([]), { n: 0 });
  });

  it('what-ifs are compared with AI-only on the same foods; approximate values stay out', () => {
    const a = scoreEntry(
      normalizeEntry({ file: '1.jpg', foods: [{ name: 'Empanada', grams: 160, pieces: 2, kcal: 480 }] }),
      { items: [aiItem({ food_name: 'Empanada', estimated_weight_g: 240, calories: 780, piece_count: 3 })] },
    );
    const b = scoreEntry(
      normalizeEntry({ file: '2.jpg', foods: [{ name: 'Chicken adobo', grams: 200, kcal: 300 }] }),
      { items: [aiItem()] },
    );
    const c = scoreEntry(normalizeEntry({ file: '3.jpg', expected: 'Pork adobo', grams: 160 }), { items: [aiItem({ food_name: 'Pork adobo' })] });
    const sum = summarize([a, b, c]);
    assert.equal(sum.kcal_food.ai.n, 2);
    assert.equal(sum.kcal_food.pieces_fixed.n, 1);
    assert.equal(sum.kcal_food.pieces_fixed.ai_same_foods.mape, 62.5);
    assert.equal(sum.approximate_excluded, 1);
    assert.equal(sum.identification.top1, 3);
  });

  it('CSV has one row per food and escapes text', () => {
    const r = scoreEntry(normalizeEntry({ file: 'a,b.jpg', foods: [{ name: 'Adobo "special"', grams: 200, kcal: 300 }] }), { items: [aiItem()] });
    const lines = toCsv([r]).trim().split('\r\n');
    assert.equal(lines.length, 2);
    assert.ok(lines[1].startsWith('"a,b.jpg","Adobo ""special"""'));
  });
});
