// Topbar user id: notifications must load on every page, with or without a userId prop.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveAuthedUserId } from '../../src/lib/authedUserId.js';

describe('resolveAuthedUserId', () => {
  it('uses the page-provided userId when there is one (unchanged behaviour)', () => {
    assert.equal(resolveAuthedUserId({ userId: 5, user: { id: 9 }, sessionValid: true }), 5);
  });

  it('falls back to the signed-in user when the page omits userId (the Plans page bug)', () => {
    assert.equal(resolveAuthedUserId({ userId: undefined, user: { id: 9 }, sessionValid: true }), 9);
    assert.equal(resolveAuthedUserId({ userId: null, user: { id: 9 }, sessionValid: true }), 9);
  });

  it('never returns an id before the session is proven (no 401 spam)', () => {
    assert.equal(resolveAuthedUserId({ userId: 5, user: { id: 9 }, sessionValid: false }), null);
    assert.equal(resolveAuthedUserId({ userId: 5, user: { id: 9 }, sessionValid: undefined }), null);
    assert.equal(resolveAuthedUserId({ userId: 5, user: { id: 9 }, sessionValid: 'yes' }), null);
  });

  it('is null when nobody is signed in or input is missing', () => {
    assert.equal(resolveAuthedUserId({ sessionValid: true }), null);
    assert.equal(resolveAuthedUserId({ user: null, sessionValid: true }), null);
    assert.equal(resolveAuthedUserId(), null);
  });
});
