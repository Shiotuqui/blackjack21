import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { DUR } from '../../styles/motion';

const CHIPS = [5, 10, 25, 100, 500] as const;
const CHIP_CLS: Record<number, string> = {
  5: 'bg-chip-5 text-felt-950',
  10: 'bg-chip-10 text-white',
  25: 'bg-chip-25 text-white',
  100: 'bg-chip-100 text-white',
  500: 'bg-chip-500 text-white',
};
const fmt = new Intl.NumberFormat('en-US');

export function BetControls({ bet, bankroll, maxBet, onChip, onClear, onDeal, dealReason, broke, onReset, busy }: {
  bet: number; bankroll: number; maxBet: number; onChip: (v: number) => void; onClear: () => void;
  onDeal: () => void; dealReason: string | null; broke: boolean; onReset: () => void; busy: boolean;
}) {
  if (broke)
    return (
      <div className="flex flex-col items-center gap-2 py-1 text-center">
        <p className="text-sm">Out of play chips.</p>
        <button type="button" onClick={onReset} className="flex h-12 items-center gap-2 rounded-[12px] bg-accent px-5 font-semibold text-accent-ink hover:bg-accent-hover">
          <RotateCcw className="size-4" aria-hidden /> Reset to 1,000 chips
        </button>
      </div>
    );
  const cap = Math.min(maxBet, bankroll);
  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-4">
      <div role="group" aria-label="Chips" className="flex justify-center gap-3">
        {CHIPS.map((v, i) => {
          const disabled = bet + v > cap;
          return (
            <motion.button
              key={v}
              type="button"
              data-mi="MI-01"
              aria-label={`Add ${v} chip`}
              aria-keyshortcuts={String(i + 1)}
              aria-disabled={disabled}
              whileTap={disabled ? undefined : { scale: 0.94 }}
              transition={{ duration: DUR.instant }}
              onClick={() => !disabled && onChip(v)}
              className={`grid size-12 place-items-center rounded-full text-sm font-bold shadow-chip ring-4 ring-inset ring-white/70 tabular [outline:2px_dashed_rgb(255_255_255/0.5)] outline-offset-[-8px] lg:size-14 ${CHIP_CLS[v]} ${disabled ? 'opacity-40' : ''}`}
            >
              {v}
            </motion.button>
          );
        })}
      </div>
      <div className="flex items-center justify-center gap-2">
        <span className="min-w-[72px] text-center text-sm tabular" aria-live="off">
          Bet <motion.span key={bet} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: DUR.instant }} className="font-semibold">{fmt.format(bet)}</motion.span>
        </span>
        <button type="button" onClick={onClear} disabled={bet === 0} className="h-12 rounded-[12px] px-3 text-sm text-white/72 hover:bg-white/10 disabled:opacity-40">
          Clear
        </button>
        <motion.button
          type="button"
          data-mi="MI-02"
          aria-disabled={!!dealReason || busy}
          aria-keyshortcuts="Enter"
          title={dealReason ?? 'Deal (Enter)'}
          whileTap={dealReason ? undefined : { y: 2 }}
          onClick={() => !dealReason && !busy && onDeal()}
          className={`h-12 min-w-[112px] rounded-[12px] bg-accent px-5 text-md font-semibold text-accent-ink transition-colors hover:bg-accent-hover ${dealReason || busy ? 'cursor-not-allowed opacity-40' : ''}`}
        >
          Deal
        </motion.button>
      </div>
      {dealReason && <p className="text-center text-xs text-white/72 lg:hidden">{dealReason}</p>}
    </div>
  );
}
