import { handValue } from '../../engine/hand';
import type { RoundState } from '../../engine/round';
import { STAGGER } from '../../styles/motion';
import { CardSlot, PlayingCard } from './PlayingCard';
import { TotalBadge } from './TotalBadge';

export function DealerArea({ round, loading }: { round: RoundState; loading: boolean }) {
  const shown = round.holeRevealed ? round.dealer : round.dealer.slice(0, 1);
  const v = handValue(shown);
  return (
    <section aria-label="Dealer" className="glass-thin mx-4 mt-2 flex min-h-[calc(var(--card-h)+72px)] flex-col items-center gap-2 !rounded-t-[20px] !rounded-b-[28px] pb-4 pt-3 lg:mx-0 lg:!rounded-b-[120px]">
      <span className="text-xs uppercase tracking-wide text-white/72">Dealer</span>
      <div className="flex items-center">
        {round.dealer.length === 0
          ? loading ? <><CardSlot /><div className="-ml-[calc(var(--card-w)*0.55)] lg:-ml-[calc(var(--card-w)*0.4)]"><CardSlot /></div></> : <div className="h-[var(--card-h)]" />
          : round.dealer.map((c, i) => (
              <PlayingCard key={`${i}-${c.code}`} card={c} faceUp={i !== 1 || round.holeRevealed} overlap={i > 0} delay={i < 2 ? (i * 2 + 1) * STAGGER.deal : 0} />
            ))}
      </div>
      {round.dealer.length > 0 && <TotalBadge total={v.total} soft={v.soft} bust={v.total > 21} />}
    </section>
  );
}
