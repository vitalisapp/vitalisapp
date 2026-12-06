import { useEffect, useState } from 'react';

/** 05:00–11:59 morning · 12:00–17:59 afternoon · otherwise evening (incl. after midnight). */
export function partOfDayFor(hour) {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  return 'evening';
}

/**
 * Current part of the day from the viewer's local clock. Re-checked every
 * 30 s, so a dashboard left open flips from "morning" to "afternoon" on its
 * own at the boundary instead of waiting for a reload.
 */
export function usePartOfDay() {
  const [part, setPart] = useState(() => partOfDayFor(new Date().getHours()));
  useEffect(() => {
    const tick = () => setPart(partOfDayFor(new Date().getHours()));
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  return part;
}
