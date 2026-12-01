// Source: inspired by React Bits "Count Up" (https://reactbits.dev/text-animations/count-up) · License: MIT + Commons Clause · Modified: hand-built (rAF tween, no deps)
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const fmt = new Intl.NumberFormat('en-US');

/** Tweens old → new value with ease-out; instant under reduced motion. */
export function CountUp({ value, duration = 600, format = (n: number) => fmt.format(n), className }: {
  value: number; duration?: number; format?: (n: number) => string; className?: string;
}) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);
  useEffect(() => {
    const from = fromRef.current;
    fromRef.current = value;
    if (reduce || from === value || !Number.isFinite(from)) { setShown(value); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(from + (value - from) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, reduce]);
  return <span className={className}>{format(shown)}</span>;
}
