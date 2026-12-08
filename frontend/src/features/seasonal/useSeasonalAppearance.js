import { useContext } from 'react';
import { SeasonalAppearanceContext } from './seasonalContext.js';

// What a component sees with no provider (tests, isolated renders): the original, undecorated app.
const INERT = Object.freeze({
  prefs: Object.freeze({ mode: 'off', manualId: null, animations: true }),
  activeEvent: null,
  dynamicEvent: null,
  source: 'off',
  scope: 'user',
  perfRoute: false,
  motionAllowed: false,
  saving: false,
  saveError: '',
  placeAllowed: () => false,
  update: async () => ({ ok: false }),
  retrySync: () => {},
});

/** Seasonal appearance state for any component. Always safe to call. */
export function useSeasonalAppearance() {
  return useContext(SeasonalAppearanceContext) || INERT;
}
