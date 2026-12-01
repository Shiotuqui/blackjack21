import { motion, useReducedMotion } from 'motion/react';
import type { CountSnapshot } from '../../strategy/types';
import { DUR, EASE_OUT } from '../../styles/motion';

const sign = (n: number, d = 0) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d);

/** MI-09 running count pulse, MI-10 shoe meter (cut card at 75% penetration). */
export function CountPanel({ count, remaining, total, penetration, className = '' }: {
  count: CountSnapshot; remaining: number; total: number; penetration: number; className?: string;
}) {
  const reduce = useReducedMotion();
  const fill = Math.max(0, Math.min(1, remaining / total));
  const tint = count.running > 0 ? 'text-win' : count.running < 0 ? 'text-lose' : 'text-white';
  return (
    <section aria-label="Hi-Lo count" className={`glass-thick flex flex-col gap-3 !rounded-[20px] p-4 ${className}`}>
      <h2 className="text-sm font-semibold">Hi-Lo count</h2>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-white/72">Running</p>
          <motion.p key={count.running} data-mi="MI-09" className={`text-xl font-semibold tabular ${tint}`}
            initial={reduce || count.running === 0 ? false : { scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: DUR.fast }}>
            {sign(count.running)}
          </motion.p>
        </div>
        <div>
          <p className="text-xs text-white/72">True</p>
          <p className="text-xl font-semibold tabular">{sign(count.trueCount, 1)}</p>
        </div>
      </div>
      <div>
        <div className="mb-1 flex justify-between text-xs text-white/72 tabular">
          <span>Decks left</span>
          <span>{count.decksRemaining.toFixed(1)} decks</span>
        </div>
        <div className="relative h-2 overflow-hidden rounded-full bg-white/15" role="meter" aria-valuemin={0} aria-valuemax={total / 52} aria-valuenow={Number(count.decksRemaining.toFixed(1))} aria-label="Decks remaining">
          <motion.div data-mi="MI-10" className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-accent"
            initial={false} animate={{ scaleX: fill }} transition={{ duration: reduce ? 0 : DUR.base, ease: EASE_OUT }} />
          <span className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${(1 - penetration) * 100}%` }} title="Cut card" aria-hidden />
        </div>
      </div>
    </section>
  );
}
