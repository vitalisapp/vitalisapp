// Tab title unread count: prefix added/removed, never stacked, route titles kept.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatTabTitle, updateTabTitle, clearTabTitle } from '../../src/lib/tabTitle.js';

describe('tab title unread count', () => {
  it('plain title at zero, prefixed otherwise', () => {
    assert.equal(formatTabTitle('Vitalis', 0), 'Vitalis');
    assert.equal(formatTabTitle('Vitalis', 1), '(1) Vitalis');
    assert.equal(formatTabTitle('Vitalis', 5), '(5) Vitalis');
  });

  it('never stacks prefixes and replaces the old count', () => {
    assert.equal(formatTabTitle('(2) Vitalis', 4), '(4) Vitalis');
    assert.equal(formatTabTitle('(2) Vitalis', 0), 'Vitalis');
  });

  it('treats invalid counts as zero', () => {
    for (const v of [undefined, null, NaN, -3, 'abc']) assert.equal(formatTabTitle('Vitalis', v), 'Vitalis');
  });

  it('keeps route-specific titles', () => {
    assert.equal(formatTabTitle('Dashboard · Vitalis', 3), '(3) Dashboard · Vitalis');
  });

  it('updates and clears a document, and tolerates no document', () => {
    const doc = { title: 'Vitalis' };
    updateTabTitle(2, doc);
    assert.equal(doc.title, '(2) Vitalis');
    updateTabTitle(2, doc);
    assert.equal(doc.title, '(2) Vitalis');
    clearTabTitle(doc);
    assert.equal(doc.title, 'Vitalis');
    assert.doesNotThrow(() => updateTabTitle(1, null));
  });
});
