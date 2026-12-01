import type { SimResult } from '../../sim/simulate';
import { STRAT_STYLE } from './ResultsTable';

const W = 640, H = 260, PAD = { l: 52, r: 12, t: 12, b: 28 };

/** Hand-made SVG polyline chart, one series per strategy (no chart library — ADR 0001). */
export function BankrollChart({ results }: { results: SimResult[] }) {
  const all = results.flatMap((r) => r.curve);
  let lo = Math.min(...all), hi = Math.max(...all);
  if (lo === hi) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.05;
  lo -= pad; hi += pad;
  const x = (i: number, n: number) => PAD.l + (i / Math.max(1, n - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  const rounds = results[0]?.rounds ?? 0;
  const start = results[0]?.curve[0] ?? 0;
  return (
    <section aria-label="Bankroll over time" className="glass-thick flex flex-col gap-2 !rounded-[20px] p-4">
      <h2 className="text-md font-semibold">Bankroll over {rounds.toLocaleString('en-US')} rounds</h2>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-64 w-full lg:h-80" role="img"
        aria-label={results.map((r) => `${STRAT_STYLE[r.strategyId].name} ends at ${Math.round(r.curve.at(-1) ?? 0)}`).join('; ')}>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="rgb(255 255 255 / 0.10)" />
            <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" fontSize="13" fill="rgb(255 255 255 / 0.72)">{Math.round(v).toLocaleString('en-US')}</text>
          </g>
        ))}
        {start >= lo && start <= hi && <line x1={PAD.l} x2={W - PAD.r} y1={y(start)} y2={y(start)} stroke="rgb(255 255 255 / 0.35)" strokeDasharray="2 4" />}
        <text x={PAD.l} y={H - 8} fontSize="13" fill="rgb(255 255 255 / 0.72)">0</text>
        <text x={W - PAD.r} y={H - 8} fontSize="13" textAnchor="end" fill="rgb(255 255 255 / 0.72)">{rounds.toLocaleString('en-US')}</text>
        {results.map((r) => (
          <polyline key={r.strategyId} fill="none" stroke={STRAT_STYLE[r.strategyId].color} strokeWidth={2}
            strokeDasharray={STRAT_STYLE[r.strategyId].dash} strokeLinejoin="round"
            points={r.curve.map((v, i) => `${x(i, r.curve.length).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} />
        ))}
      </svg>
      <ul className="flex flex-wrap gap-4 text-xs text-white/72">
        {results.map((r) => (
          <li key={r.strategyId} className="flex items-center gap-2">
            <svg width="24" height="6" aria-hidden><line x1="0" x2="24" y1="3" y2="3" stroke={STRAT_STYLE[r.strategyId].color} strokeWidth="2" strokeDasharray={STRAT_STYLE[r.strategyId].dash} /></svg>
            {STRAT_STYLE[r.strategyId].name}
          </li>
        ))}
      </ul>
    </section>
  );
}
