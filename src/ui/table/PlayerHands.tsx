import { motion, useReducedMotion } from 'motion/react';
import { handValue, isBlackjack } from '../../engine/hand';
import type { RoundState } from '../../engine/round';
import { STAGGER } from '../../styles/motion';
import { PlayingCard } from './PlayingCard';
import { ResultBadge } from './ResultBadge';
import { TotalBadge } from './TotalBadge';

const fmt = new Intl.NumberFormat('en-US');

export function PlayerHands({ round }: { round: RoundState }) {
  const reduce = useReducedMotion();
  const multi = round.hands.length > 1;
  if (round.hands.length === 0)
    return (
      <div className="flex h-[calc(var(--card-h)+44px)] items-center justify-center text-sm text-white/72">
        Place a bet and press Deal.
      </div>
    );
  return (
    <div className="flex w-full snap-x justify-center gap-4 overflow-x-auto pb-1">
      {round.hands.map((h, hi) => {
        const v = handValue(h.cards);
        const bust = v.total > 21;
        const active = multi && round.phase === 'playerTurn' && hi === round.activeHand;
        const result = round.results?.[hi];
        const bj = isBlackjack(h) && round.phase === 'roundOver';
        return (
          <motion.div
            key={hi}
            data-mi={bust ? 'MI-05' : undefined}
            aria-label={`${multi ? `Hand ${hi + 1}` : 'Your hand'}, ${v.soft && v.total < 21 ? 'soft ' : ''}${v.total}${active ? ', active' : ''}`}
            animate={bust && !reduce ? { x: [0, -2, 2, -2, 2, -2, 0] } : { x: 0 }}
            transition={{ duration: 0.24 }}
            className={`flex shrink-0 snap-center flex-col items-center gap-2 rounded-[16px] p-2 transition-opacity ${
              active ? 'ring-2 ring-accent' : ''
            } ${multi && round.phase === 'playerTurn' && !active ? 'opacity-60' : ''} ${bj ? 'shadow-[0_0_24px_rgb(245_196_81/0.55)] ring-2 ring-accent' : ''}`}
          >
            <div className="flex items-center">
              {h.cards.map((c, ci) => (
                <PlayingCard key={`${ci}-${c.code}`} card={c} overlap={ci > 0} dim={bust} delay={ci < 2 && !h.fromSplit ? ci * 2 * STAGGER.deal : 0} />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <TotalBadge total={v.total} soft={v.soft} bust={bust} label={bust ? `Bust ${v.total}` : undefined} />
              <span className="text-xs text-white/72 tabular">Bet {fmt.format(h.bet)}{h.doubled ? ' (2×)' : ''}</span>
            </div>
            {result && <ResultBadge result={result} delay={hi * STAGGER.result} />}
          </motion.div>
        );
      })}
    </div>
  );
}
