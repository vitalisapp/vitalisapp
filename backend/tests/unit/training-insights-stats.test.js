// tests/unit/training-insights-stats.test.js — collectStats() row handling (mocked DB, no network).
// Regression: aggregate queries return ONE row inside the rows array, but the
// service read `.avg_secs` / `.vol` / `.secs` off the array itself, so the
// 7-day average, both volume totals and this week's minutes were always
// null/0 no matter what the database held.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');

const db = require('../../src/config/db');
const realExecute = db.execute;
const realQuery = db.query;

let collectStats;

before(() => {
  db.execute = async (sql) => {
    if (/GROUP BY status/.test(sql)) return [[{ status: 'completed', n: 4 }], []];
    if (/AVG\(duration_seconds\)/.test(sql)) return [[{ avg_secs: 1800 }], []];
    if (/difficulty_rating/.test(sql)) return [[{ difficulty_rating: 3 }], []];
    if (/SUM\(ws\.weight_kg/.test(sql)) {
      // The "previous 14 days" window is the one that reaches back 28 days.
      return [[{ vol: /INTERVAL 28 DAY/.test(sql) ? 500 : 1200 }], []];
    }
    if (/SELECT DISTINCT DATE/.test(sql)) return [[], []];
    if (/AS secs FROM workout_logs/.test(sql)) return [[{ secs: 5400 }], []];
    throw new Error('unexpected SQL: ' + sql);
  };
  db.query = async (sql) => {
    if (/YEARWEEK/.test(sql)) return [[{ yw: 202647, mins: 60 }], []];
    throw new Error('unexpected SQL: ' + sql);
  };

  const servicePath = require.resolve('../../src/services/trainingInsights.service');
  delete require.cache[servicePath];
  ({ collectStats } = require(servicePath));
});

after(() => {
  db.execute = realExecute;
  db.query = realQuery;
});

describe('collectStats — aggregate rows', () => {
  it('reads the single aggregate row, not the rows array', async () => {
    const stats = await collectStats(1);
    assert.equal(stats.avgMinutes7d, 30, '1800s average → 30 min');
    assert.equal(stats.volumeLast14, 1200);
    assert.equal(stats.volumePrev14, 500);
    assert.equal(stats.minutesThisWeek, 90, '5400s → 90 min');
    assert.equal(stats.completed, 4);
  });
});
