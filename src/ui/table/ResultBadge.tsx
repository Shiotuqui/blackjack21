import { motion } from 'motion/react';
import { Check, Equal, Sparkles, X } from 'lucide-react';
import type { HandResult } from '../../engine/settle';
import { DUR, EASE_OUT } from '../../styles/motion';

const fmt = new Intl.NumberFormat('en-US');
const signed = (n: number) => (n > 0 ? `+${fmt.format(n)}` : n < 0 ? `−${fmt.format(-n)}` : '0');

/** MI-07 result reveal (icon + text, never colour alone). MI-06 blackjack variant. */
export function ResultBadge({ result, delay = 0 }: { result: HandResult; delay?: number }) {
  const { outcome, net } = result;
  const conf = {
    blackjack: { cls: 'bg-badge-blackjack border-accent/50', icon: <Sparkles className="size-4 text-accent" aria-hidden />, text: `Blackjack ${signed(net)}` },
    win: { cls: 'bg-badge-win border-win/40', icon: <Check className="size-4 text-win" aria-hidden />, text: `Win ${signed(net)}` },
    push: { cls: 'bg-badge-push border-push/40', icon: <Equal className="size-4 text-push" aria-hidden />, text: 'Push' },
    lose: { cls: 'bg-badge-lose border-lose/40', icon: <X className="size-4 text-lose" aria-hidden />, text: `Lose ${signed(net)}` },
    bust: { cls: 'bg-badge-lose border-lose/40', icon: <X className="size-4 text-lose" aria-hidden />, text: `Bust ${signed(net)}` },
  }[outcome];
  return (
    <motion.span
      data-mi={outcome === 'blackjack' ? 'MI-06' : 'MI-07'}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: DUR.base, ease: EASE_OUT, delay }}
      className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold text-white tabular ${conf.cls}`}
    >
      {conf.icon}
      {conf.text}
    </motion.span>
  );
}
