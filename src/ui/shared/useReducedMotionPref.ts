import { useEffect, useState } from 'react';
import { KEYS, load, save } from '../../lib/storage';

/** In-app "Reduce motion" toggle (About sheet), on top of the OS prefers-reduced-motion. */
export function useReducedMotionPref(): [boolean, (v: boolean) => void] {
  const [on, setOn] = useState(() => load(KEYS.reducedMotion, false));
  useEffect(() => {
    save(KEYS.reducedMotion, on);
    document.documentElement.dataset.reducedMotion = String(on);
  }, [on]);
  return [on, setOn];
}
