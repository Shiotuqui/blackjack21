import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CountUp } from '../../components/ui/CountUp';
import { DUR } from '../../styles/motion';

const fmt = new Intl.NumberFormat('en-US');

/** MI-12 bankroll count-up + floating delta chip. */
export function BankrollDisplay({ bankroll, roundNet, settledKey, large = false }: { bankroll: number; roundNet: number; settledKey: number; large?: boolean }) {
  const [delta, setDelta] = useState<{ v: number; k: number } | null>(null);
  const last = useRef(settledKey);
  useEffect(() => {
    if (settledKey === last.current) return;
    last.current = settledKey;
    setDelta({ v: roundNet, k: settledKey });
    const t = setTimeout(() => setDelta(null), 1200);
    return () => clearTimeout(t);
  }, [settledKey, roundNet]);
  return (
    <span className="relative inline-flex items-baseline gap-2">
      <CountUp value={bankroll} className={`${large ? 'text-2xl' : 'text-sm'} font-semibold tabular`} />
      <AnimatePresence>
        {delta && delta.v !== 0 && (
          <motion.span key={delta.k} data-mi="MI-12" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: DUR.base }}
            className={`rounded-full px-2 text-xs font-semibold tabular ${delta.v > 0 ? 'bg-badge-win' : 'bg-badge-lose'}`}>
            {delta.v > 0 ? `+${fmt.format(delta.v)}` : `−${fmt.format(-delta.v)}`}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
