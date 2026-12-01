import { motion } from 'motion/react';
import { DUR, EASE_OUT } from '../../styles/motion';

/** Inline insurance bar (not a modal), per Juno's flow. */
export function InsurancePrompt({ amount, canAfford, onAnswer }: { amount: number; canAfford: boolean; onAnswer: (take: boolean) => void }) {
  return (
    <motion.div
      role="group"
      aria-label="Insurance"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DUR.base, ease: EASE_OUT }}
      className="flex flex-wrap items-center justify-center gap-2"
    >
      <span className="text-sm font-medium">Dealer shows A — Insurance?</span>
      <button type="button" onClick={() => onAnswer(false)} className="h-12 rounded-[12px] bg-accent px-5 font-semibold text-accent-ink hover:bg-accent-hover">
        No
      </button>
      <button
        type="button"
        disabled={!canAfford}
        onClick={() => onAnswer(true)}
        className="h-12 rounded-[12px] border border-white/20 bg-white/12 px-4 font-semibold hover:bg-white/20 disabled:opacity-40"
      >
        Yes ({amount})
      </button>
    </motion.div>
  );
}
