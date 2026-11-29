/**
 * Runtime check for untrusted JSON (provider responses, request bodies): true
 * for any non-null object, narrowing `unknown` so its keys can be read safely.
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return typeof value === 'object' && value !== null;
}

module.exports = { isRecord };
