import { Play, Square } from 'lucide-react';
import type { SimStatus } from './useSimulation';

const SIZES = [1_000, 10_000, 100_000];
const label = (n: number) => (n >= 1000 ? `${n / 1000}k` : String(n));

export function SimForm({ rounds, setRounds, seed, setSeed, status, progress, onRun, onCancel }: {
  rounds: number; setRounds: (n: number) => void; seed: number; setSeed: (n: number) => void;
  status: SimStatus; progress: { done: number; total: number }; onRun: () => void; onCancel: () => void;
}) {
  const running = status === 'running';
  const pct = progress.total ? Math.round((100 * progress.done) / progress.total) : 0;
  return (
    <section aria-label="Simulation settings" className="glass flex flex-col gap-1 !rounded-[20px] p-4 lg:sticky lg:top-24">
      <h2 className="mb-1 text-md font-semibold">Simulate</h2>
      <div className="flex h-12 items-center justify-between border-b border-white/10">
        <span id="hands-label" className="text-sm">Rounds</span>
        <div role="radiogroup" aria-labelledby="hands-label" className="flex rounded-full bg-black/20 p-1">
          {SIZES.map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rounds === n} disabled={running} onClick={() => setRounds(n)}
              className={`h-8 rounded-full px-3 text-sm font-medium disabled:opacity-50 ${rounds === n ? 'bg-white/20 text-white' : 'text-white/72'}`}>
              {label(n)}
            </button>
          ))}
        </div>
      </div>
      <label className="flex h-12 items-center justify-between border-b border-white/10">
        <span className="text-sm">Seed</span>
        <input type="number" inputMode="numeric" min={0} value={seed} disabled={running}
          onChange={(e) => setSeed(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
          className="h-10 w-28 rounded-[12px] bg-black/25 px-3 text-right text-sm tabular disabled:opacity-50" />
      </label>
      <div className="flex h-12 items-center justify-between border-b border-white/10">
        <span className="text-sm">Rules</span>
        <span className="rounded-[12px] bg-black/25 px-3 py-2 text-sm">6D · S17 · DAS · 3:2</span>
      </div>
      <div className="flex h-12 items-center justify-between">
        <span className="text-sm">Base bet</span>
        <span className="rounded-[12px] bg-black/25 px-3 py-2 text-sm tabular">10 (Hi-Lo: 10–80)</span>
      </div>
      {running ? (
        <div className="mt-2 flex flex-col gap-2">
          <div className="h-1 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Simulation progress">
            <div className="h-full origin-left bg-accent transition-transform duration-[240ms]" style={{ transform: `scaleX(${pct / 100})` }} />
          </div>
          <p className="text-xs text-white/72 tabular" aria-live="polite">{pct}% · {progress.done.toLocaleString('en-US')} rounds</p>
          <button type="button" onClick={onCancel} className="flex h-12 items-center justify-center gap-2 rounded-[12px] border border-white/20 bg-white/12 font-semibold hover:bg-white/20">
            <Square className="size-4" aria-hidden /> Cancel
          </button>
        </div>
      ) : (
        <button type="button" onClick={onRun} className="mt-2 flex h-12 items-center justify-center gap-2 rounded-[12px] bg-accent font-semibold text-accent-ink hover:bg-accent-hover">
          <Play className="size-4" aria-hidden /> {status === 'done' ? 'Run again' : 'Run'}
        </button>
      )}
    </section>
  );
}
