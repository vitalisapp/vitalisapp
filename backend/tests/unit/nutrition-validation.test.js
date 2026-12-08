// Centralized nutrition validation + the one-retry orchestration (AI mocked; no network).
const { describe, it, mock } = require('node:test');
const assert = require('node:assert/strict');
const v = require('../../src/utils/nutritionValidation');

const good = (o = {}) => ({ food_name: 'Chicken adobo', calories: 330, protein: 25, carbs: 5, fat: 22, estimated_weight_g: 200, ...o });

describe('validateAnalysis', () => {
  it('accepts a consistent item and computes totals itself', () => {
    const r = v.validateAnalysis({ items: [good(), good({ food_name: 'Rice', calories: 200, protein: 4, carbs: 44, fat: 0.4, estimated_weight_g: 150 })], totals: { calories: 99999 } });
    assert.deepEqual(r.severe, []);
    assert.equal(r.totals.calories, 530);
    assert.equal(r.totals.protein, 29);
    assert.equal(r.items.length, 2);
  });
  it('flags (not overwrites) moderate kcal mismatch, severe beyond tolerance', () => {
    const mild = v.validateAnalysis({ items: [good({ calories: 430 })] }); // ~23% gap
    assert.deepEqual(mild.severe, []);
    assert.ok(mild.items[0].review_reasons.includes('macro_mismatch'));
    assert.equal(mild.items[0].calories, 430);
    const bad = v.validateAnalysis({ items: [good({ calories: 900 })] });
    assert.ok(bad.severe.includes('energy_mismatch'));
  });
  it('detects impossible mass and density', () => {
    assert.ok(v.validateAnalysis({ items: [good({ estimated_weight_g: 20 })] }).severe.includes('impossible_mass'));
    assert.ok(v.validateAnalysis({ items: [good({ calories: 3000, protein: 0, carbs: 0, fat: 333, estimated_weight_g: 100 })] }).severe.includes('impossible_density'));
  });
  it('removes exact duplicates and flags near-duplicates', () => {
    const exact = v.validateAnalysis({ items: [good(), good()] });
    assert.equal(exact.items.length, 1);
    const near = v.validateAnalysis({ items: [good(), good({ calories: 300, fat: 19 })] });
    assert.equal(near.items.length, 2);
    assert.ok(near.items[1].review_reasons.includes('portion_unusual'));
  });
  it('drops nameless entries, normalizes junk numbers, never emits NaN', () => {
    const r = v.validateAnalysis({ items: [{ food_name: 'Unknown food', calories: 5 }, null, 'x', good({ calories: 'abc', protein: -3 })] });
    assert.equal(r.dropped, 3);
    for (const k of Object.keys(r.totals)) assert.ok(r.totals[k] === null || Number.isFinite(r.totals[k]), k);
  });
  it('rejects malformed payloads and empty lists', () => {
    assert.ok(v.validateAnalysis({ items: 'nope' }).severe.includes('malformed_payload'));
    assert.ok(v.validateAnalysis(null).severe.includes('malformed_payload'));
    assert.ok(v.validateAnalysis({ items: [] }).severe.includes('empty_items'));
  });
  it('keeps zero-calorie drinks', () => {
    const r = v.validateAnalysis({ items: [{ food_name: 'Water', calories: 0, protein: 0, carbs: 0, fat: 0 }] });
    assert.equal(r.items.length, 1);
    assert.deepEqual(r.severe, []);
  });
  it('reports scene and reliability notes', () => {
    const r = v.validateAnalysis({ scene: 'Shared-Table', items: [good(), good({ food_name: 'Pancit', calories: 300, protein: 10, carbs: 50, fat: 7 }), good({ food_name: 'Lumpia', calories: 250, protein: 8, carbs: 20, fat: 15 })] });
    assert.equal(r.scene, 'shared_table');
    for (const n of ['estimate', 'shared_table', 'multiple_dishes']) assert.ok(r.notes.includes(n), n);
    assert.equal(v.validateAnalysis({ scene: 'bogus', items: [good()] }).scene, 'single_meal');
  });
  it('honours a configurable tolerance', () => {
    const r = v.validateAnalysis({ items: [good({ calories: 360 })] }, { kcalTolerance: 0.01 });
    assert.ok(r.items[0].review_reasons.includes('macro_mismatch'));
  });
});

describe('correction + drop helpers', () => {
  it('builds a bounded note naming only validator reasons', () => {
    const n = v.buildCorrectionNote(['impossible_mass', 'x']);
    assert.match(n, /CORRECTION/);
    assert.ok(n.length < 700);
    assert.equal(v.buildCorrectionNote(['x']), '');
  });
  it('drops only physically impossible items', () => {
    const r = v.dropImpossibleItems({ items: [good(), good({ food_name: 'Bad', estimated_weight_g: 10 }), good({ food_name: 'Noisy', calories: 900 })] });
    assert.deepEqual(r.items.map((i) => i.food_name), ['Chicken adobo', 'Noisy']);
  });
});

describe('analyzeAndClamp orchestration (mocked AI)', () => {
  const gem = require('../../src/config/gemini');
  const reply = (obj) => JSON.stringify(obj);
  const load = (answers) => {
    const calls = [];
    mock.method(gem, 'analyzeFoodImage', async (_b, _m, opts) => { calls.push(opts?.correction || ''); return answers.shift(); });
    delete require.cache[require.resolve('../../src/services/foodLogs.service')];
    return { svc: require('../../src/services/foodLogs.service'), calls };
  };
  const goodReply = () => reply({ items: [good()], scene: 'single_meal', suggestion: 's' });
  const badReply = () => reply({ items: [good({ estimated_weight_g: 10 })], suggestion: 's' });

  it('does not retry a valid result', async () => {
    const { svc, calls } = load([goodReply()]);
    const r = await svc.analyzeAndClamp('a');
    assert.equal(calls.length, 1);
    assert.equal(r.success, true);
    assert.equal(r.totals.calories, 330);
    assert.ok(r.reliability.notes.includes('estimate'));
    mock.restoreAll();
  });
  it('retries exactly once on a hard failure and uses the corrected answer', async () => {
    const { svc, calls } = load([badReply(), goodReply()]);
    const r = await svc.analyzeAndClamp('b');
    assert.equal(calls.length, 2);
    assert.match(calls[1], /CORRECTION/);
    assert.equal(r.success, true);
    mock.restoreAll();
  });
  it('never makes a third call and returns a safe failure when both attempts are impossible', async () => {
    const { svc, calls } = load([badReply(), badReply(), goodReply()]);
    const r = await svc.analyzeAndClamp('c');
    assert.equal(calls.length, 2);
    assert.equal(r.success, false);
    assert.equal(r.code, 'ANALYSIS_UNRELIABLE');
    mock.restoreAll();
  });
});
