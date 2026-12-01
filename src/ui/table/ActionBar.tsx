import type { Action } from '../../engine/actions';
import type { Hand } from '../../engine/hand';

const ACTIONS: { a: Action; label: string; key: string }[] = [
  { a: 'hit', label: 'Hit', key: 'H' },
  { a: 'stand', label: 'Stand', key: 'S' },
  { a: 'double', label: 'Double', key: 'D' },
  { a: 'split', label: 'Split', key: 'P' },
];

function reason(a: Action, hand: Hand | undefined, bankroll: number, handsCount: number, maxHands: number): string {
  if (!hand) return 'Not your turn';
  if (a === 'double') {
    if (hand.cards.length !== 2) return 'Double only on your first two cards';
    if (hand.splitAces) return 'Split aces get one card only';
    if (bankroll < hand.bet) return 'Not enough chips to double';
  }
  if (a === 'split') {
    if (hand.cards.length !== 2) return 'Split needs a pair';
    if (handsCount >= maxHands) return `Maximum ${maxHands} hands`;
    if (hand.splitAces) return 'Aces cannot be resplit';
    if (bankroll < hand.bet) return 'Not enough chips to split';
    return 'Split needs a pair';
  }
  return 'Not available now';
}

export function ActionBar({ allowed, onAct, busy, hinted, hand, bankroll, handsCount, maxHands, dockRef }: {
  allowed: readonly Action[]; onAct: (a: Action) => void; busy: boolean; hinted: Action | null;
  hand: Hand | undefined; bankroll: number; handsCount: number; maxHands: number;
  dockRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div ref={dockRef} role="group" aria-label="Actions" className="grid grid-cols-4 gap-2">
      {ACTIONS.map(({ a, label, key }) => {
        const enabled = allowed.includes(a) && !busy;
        const why = enabled ? undefined : reason(a, hand, bankroll, handsCount, maxHands);
        const primary = hinted === a && enabled;
        return (
          <button
            key={a}
            type="button"
            aria-disabled={!enabled}
            aria-keyshortcuts={key}
            title={why ?? `${label} (${key})`}
            onClick={() => enabled && onAct(a)}
            className={`flex h-12 flex-col items-center justify-center rounded-[12px] text-md font-semibold leading-tight transition-[transform,background-color] duration-[180ms] active:scale-[0.96] lg:h-14 lg:min-w-[110px] ${
              primary ? 'bg-accent text-accent-ink hover:bg-accent-hover' : 'border border-white/20 bg-white/12 hover:bg-white/20'
            } ${enabled ? '' : 'cursor-not-allowed opacity-40'}`}
          >
            {label}
            <span className={`hidden text-xs lg:block ${primary ? 'text-accent-ink/80' : 'text-white/72'}`}>{key}</span>
          </button>
        );
      })}
    </div>
  );
}
