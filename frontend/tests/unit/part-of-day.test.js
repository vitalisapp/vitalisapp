import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { partOfDayFor } from '../../src/features/user/Dashboard/lib/usePartOfDay.js';

describe('partOfDayFor', () => {
  it('maps the local hour to the greeting', () => {
    for (const h of [5, 8, 11]) assert.equal(partOfDayFor(h), 'morning');
    for (const h of [12, 15, 17]) assert.equal(partOfDayFor(h), 'afternoon');
    for (const h of [18, 21, 23, 0, 3, 4]) assert.equal(partOfDayFor(h), 'evening');
  });
});
