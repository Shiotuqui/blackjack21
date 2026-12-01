import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { SimResult } from '../../sim/simulate';
import type { StrategyId } from '../../strategy/types';

export const STRAT_STYLE: Record<StrategyId, { name: string; color: string; dash?: string }> = {
  basic: { name: 'Basic strategy, flat', color: '#14b8a6' },
  hiLo: { name: 'Hi-Lo, 1–8 spread', color: '#f5c451', dash: '8 4' },
  neverBust: { name: 'Never bust', color: '#ffffff', dash: '2 4' },
};

const pct = (n: number, d: number) => (d ? ((100 * n) / d).toFixed(1) : '0.0');
const signed = (n: number, digits: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(digits)}`;

function Stat({ label, value, trend, small = false }: { label: string; value: string; trend?: number; small?: boolean }) {
  return (
    <div>
      <p className="text-xs text-white/72">{label}</p>
      <p className={`flex items-center gap-1 font-semibold tabular ${small ? 'text-sm' : 'text-lg'}`}>
        {trend !== undefined && trend !== 0 && (trend > 0 ? <ArrowUpRight className="size-4 text-win" aria-hidden /> : <ArrowDownRight className="size-4 text-lose" aria-hidden />)}
        {value}
      </p>
    </div>
  );
}

export function ResultsTable({ results }: { results: SimResult[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {results.map((r) => {
        const s = STRAT_STYLE[r.strategyId];
        const final = Math.round(r.curve.at(-1) ?? 0);
        return (
          <section key={r.strategyId} aria-label={s.name} className="glass !rounded-[20px] p-4">
            <h3 className="mb-3 flex items-center gap-2 text-md font-semibold">
              <span className="size-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
              {s.name}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="EV / round (units)" value={signed(r.evPerRound, 4)} trend={r.evPerRound} />
              <Stat label="Edge % of initial bet" value={`${signed(r.edgePct, 2)}%`} trend={r.edgePct} />
              <Stat label="Std. error / round" value={`±${r.stdErrPerRound.toFixed(4)}`} />
              <Stat label="Final bankroll" value={final.toLocaleString('en-US')} trend={final - (r.curve[0] ?? 0)} />
              <Stat label="Win / push / loss %" value={`${pct(r.wins, r.handsPlayed)} / ${pct(r.pushes, r.handsPlayed)} / ${pct(r.losses, r.handsPlayed)}`} small />
              <Stat label="Hands · time" value={`${r.handsPlayed.toLocaleString('en-US')} · ${(r.ms / 1000).toFixed(1)}s`} small />
            </div>
          </section>
        );
      })}
    </div>
  );
}
