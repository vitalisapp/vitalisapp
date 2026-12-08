import { createContext } from 'react';

/** Shared by SeasonalAppearanceProvider and useSeasonalAppearance. null = no provider mounted. */
export const SeasonalAppearanceContext = createContext(null);
