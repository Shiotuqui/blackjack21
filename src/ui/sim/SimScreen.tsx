import { useState } from 'react';
import { BankrollChart } from './BankrollChart';
import { ResultsTable } from './ResultsTable';
import { SimForm } from './SimForm';
import { useSimulation } from './useSimulation';

export function SimScreen() {
  const sim = useSimulation();
  const [rounds, setRounds] = useState(100_000);
  const [seed, setSeed] = useState(21);
  const r = sim.results;
  const basic = r?.find((x) => x.strategyId === 'basic');
  const hiLo = r?.find((x) => x.strategyId === 'hiLo');
  const diff = basic && hiLo ? (hiLo.evPerRound - basic.evPerRound) * 100 : null;

  return (
    <div className="flex flex-col gap-4 px-4 pb-8 pt-4 lg:mx-auto lg:grid lg:max-w-[1100px] lg:grid-cols-[360px_1fr] lg:items-start lg:gap-6 lg:px-6 lg:pt-6">
      <SimForm rounds={rounds} setRounds={setRounds} seed={seed} setSeed={setSeed} status={sim.status} progress={sim.progress}
        onRun={() => sim.run(rounds, seed)} onCancel={sim.cancel} />
      <div className="flex flex-col gap-4">
        {sim.status === 'error' && (
          <div role="alert" className="glass-thick !rounded-[20px] p-4 text-sm">
            Simulation stopped — try fewer hands. <span className="text-white/72">({sim.error})</span>
          </div>
        )}
        {sim.status === 'cancelled' && <p className="text-sm text-white/72" role="status">Simulation cancelled.</p>}
        {!r && sim.status !== 'running' && (
          <div className="glass !rounded-[20px] p-4 text-sm text-white/72">
            Compare three techniques on the same shuffled shoes (same seed): basic strategy with flat bets, Hi-Lo counting with a 1–8 unit bet spread, and the naive "never bust" rule. Press Run.
          </div>
        )}
        {r && (
          <>
            <BankrollChart results={r} />
            {diff !== null && basic && (
              <p className="glass !rounded-[20px] p-4 text-sm" role="status">
                {diff >= 0 ? 'Hi-Lo spread beat flat basic' : 'Hi-Lo spread trailed flat basic'} by {Math.abs(diff).toFixed(1)} units per 100 rounds.
                Basic strategy alone still loses slightly over time (house edge ≈ 0.4%; this run {basic.edgePct.toFixed(2)}%).
                {basic.rounds < 100_000 && ' Small samples swing a lot — try 100k.'}
              </p>
            )}
            <ResultsTable results={r} />
          </>
        )}
      </div>
    </div>
  );
}
