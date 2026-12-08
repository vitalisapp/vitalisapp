// Short, honest reliability notes shown under a scan result. Codes come from the backend
// validator (backend/src/utils/nutritionValidation.js NOTE_CODES); unknown codes are ignored.
export const RELIABILITY_TEXT = Object.freeze({
  estimate: 'Estimated values from a photo, not exact measurements.',
  multiple_dishes: 'Several dishes detected. Check each one before saving.',
  shared_table: 'Shared table detected. All items are selected; untick what you did not eat.',
  unclear_ingredients: 'Some ingredients are hard to identify.',
  portion_uncertain: 'Portion sizes are uncertain for some items.',
  image_quality: 'Image quality may reduce accuracy.',
});

/** @returns {string[]} display lines, in a stable order, unknown codes dropped */
export function reliabilityLines(notes) {
  const set = new Set(Array.isArray(notes) ? notes : []);
  return Object.keys(RELIABILITY_TEXT).filter((c) => set.has(c)).map((c) => RELIABILITY_TEXT[c]);
}
