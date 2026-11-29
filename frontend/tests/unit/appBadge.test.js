// PWA app-icon unread badge: set, clear, and never throw where unsupported.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { updateAppBadge, normalizeBadgeCount, clearAppBadge } from '../../src/lib/appBadge.js';

const fakeNav = () => {
  const calls = [];
  return { calls, setAppBadge: async (n) => { calls.push(['set', n]); }, clearAppBadge: async () => { calls.push(['clear']); } };
};

describe('app icon badge', () => {
  it('shows the unread count', async () => {
    const nav = fakeNav();
    assert.equal(await updateAppBadge(3, nav), 'set');
    assert.deepEqual(nav.calls, [['set', 3]]);
  });

  it('clears at zero, negative or junk', async () => {
    for (const v of [0, -2, NaN, undefined, 'abc', null]) {
      const nav = fakeNav();
      assert.equal(await updateAppBadge(v, nav), 'cleared');
      assert.deepEqual(nav.calls, [['clear']]);
    }
  });

  it('normalizes counts to whole numbers', () => {
    assert.equal(normalizeBadgeCount(2.9), 2);
    assert.equal(normalizeBadgeCount('5'), 5);
    assert.equal(normalizeBadgeCount(-1), 0);
  });

  it('clears via setAppBadge(0) when clearAppBadge is missing', async () => {
    const calls = [];
    assert.equal(await updateAppBadge(0, { setAppBadge: async (n) => { calls.push(n); } }), 'cleared');
    assert.deepEqual(calls, [0]);
  });

  it('unsupported browsers are ignored, not errors', async () => {
    assert.equal(await updateAppBadge(4, {}), 'unsupported');
    assert.equal(await updateAppBadge(0, {}), 'unsupported');
    assert.equal(await updateAppBadge(4, null), 'unsupported');
  });

  it('a rejected call (permission denied) never throws', async () => {
    const nav = { setAppBadge: async () => { throw new Error('denied'); }, clearAppBadge: async () => { throw new Error('denied'); } };
    assert.equal(await updateAppBadge(2, nav), 'failed');
    assert.equal(await updateAppBadge(0, nav), 'failed');
  });

  it('clearAppBadge helper never throws without a browser', async () => {
    await assert.doesNotReject(clearAppBadge());
  });
});
