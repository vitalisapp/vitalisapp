// Opaque, validated pagination cursor for notifications: (created_at, id).
//
// Ordering is always created_at DESC, id DESC. The id breaks ties between rows created in the same
// second, so a page boundary can never duplicate or skip a row, and because the cursor names a
// position (not an offset) new notifications arriving meanwhile cannot shift later pages.
//
// Wire format: base64url(JSON {t, id}); t = created_at as unix seconds (the column is DATETIME(0)),
// or null for a row without a timestamp. Anything that does not decode to exactly that shape is rejected.
const { AppError } = require('./errors');

const MAX_LEN = 120;
const MAX_UNIX = 253402300799; // 9999-12-31

function invalid() {
  return new AppError('That page marker is no longer valid. Reload the list.', 400, 'INVALID_CURSOR');
}

/** @param {{ created_at: Date|null, id: number }} row last row of a page */
function encodeCursor(row) {
  const t = row.created_at instanceof Date ? Math.floor(row.created_at.getTime() / 1000) : null;
  return Buffer.from(JSON.stringify({ t, id: row.id }), 'utf8').toString('base64url');
}

/** @returns {{ created_at: Date|null, id: number }} throws AppError INVALID_CURSOR */
function decodeCursor(value) {
  if (typeof value !== 'string' || !value || value.length > MAX_LEN || !/^[A-Za-z0-9_-]+$/.test(value)) throw invalid();
  let o;
  try { o = JSON.parse(Buffer.from(value, 'base64url').toString('utf8')); } catch { throw invalid(); }
  if (!o || typeof o !== 'object' || Object.keys(o).length !== 2) throw invalid();
  const { t, id } = o;
  if (!Number.isInteger(id) || id <= 0 || id > Number.MAX_SAFE_INTEGER) throw invalid();
  if (t !== null && (!Number.isInteger(t) || t < 0 || t > MAX_UNIX)) throw invalid();
  return { created_at: t === null ? null : new Date(t * 1000), id };
}

module.exports = { encodeCursor, decodeCursor };
