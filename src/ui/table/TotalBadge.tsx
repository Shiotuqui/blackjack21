import { AnimatePresence, motion } from 'motion/react';
import { DUR, EASE_OUT } from '../../styles/motion';

/** MI-04 hand total tick. Soft totals read "Soft 17". */
export function TotalBadge({ total, soft, bust = false, label }: { total: number; soft: boolean; bust?: boolean; label?: string }) {
  const text = label ?? (soft && total < 21 ? `Soft ${total}` : String(total));
  return (
    <span
      data-mi="MI-04"
      className={`relative inline-flex h-7 min-w-9 items-center justify-center overflow-hidden rounded-full border px-2 text-sm font-semibold tabular ${
        bust ? 'border-lose/60 bg-badge-lose' : 'border-white/20 bg-black/35'
      }`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={{ y: 12, opacity: 0, scale: 1.08 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: DUR.fast, ease: EASE_OUT }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
