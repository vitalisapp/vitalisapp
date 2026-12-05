// Every error code emitted from src/ must be listed in constants/errorCodes.js, so the
// registry the frontend relies on cannot silently drift.
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { ERROR_CODES, isKnownErrorCode } = require('../../src/constants/errorCodes');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (p.endsWith('.js')) out.push(p);
  }
  return out;
}

describe('error code registry', () => {
  const src = walk(path.join(__dirname, '../../src')).filter((f) => !f.endsWith('errorCodes.js'));
  const emitted = new Set();
  for (const f of src) {
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(/code:\s*['"]([A-Z0-9_]{3,})['"]/g)) emitted.add(m[1]);
    for (const m of text.matchAll(/AppError\([^;]*?,\s*\d{3},\s*['"]([A-Z0-9_]+)['"]/g)) emitted.add(m[1]);
  }

  it('lists every code the backend emits', () => {
    const missing = [...emitted].filter((c) => !isKnownErrorCode(c) && !/^(ER_|NEEDS_MIGRATION_?$)/.test(c));
    assert.deepEqual(missing, []);
  });

  it('keys equal values and are frozen', () => {
    for (const [k, v] of Object.entries(ERROR_CODES)) assert.equal(k, v);
    assert.ok(Object.isFrozen(ERROR_CODES));
    assert.ok(isKnownErrorCode('VALIDATION_ERROR'));
    assert.equal(isKnownErrorCode('nope'), false);
  });
});
