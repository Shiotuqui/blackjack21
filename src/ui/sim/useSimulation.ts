import { useCallback, useEffect, useRef, useState } from 'react';
import type { SimConfig, SimMessage, SimRequest, SimResult } from '../../sim/simulate';
import type { StrategyId } from '../../strategy/types';
import { DEFAULT_RULES } from '../../engine/rules';

export const SIM_STRATEGIES: StrategyId[] = ['basic', 'hiLo', 'neverBust'];
export type SimStatus = 'idle' | 'running' | 'done' | 'error' | 'cancelled';

/** Owns the Worker; Cancel terminates it. Same seed for all strategies (common random numbers). */
export function useSimulation() {
  const [status, setStatus] = useState<SimStatus>('idle');
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [results, setResults] = useState<SimResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const worker = useRef<Worker | null>(null);

  const stop = () => { worker.current?.terminate(); worker.current = null; };
  useEffect(() => stop, []);

  const run = useCallback((rounds: number, seed: number) => {
    stop();
    const w = new Worker(new URL('../../sim/sim.worker.ts', import.meta.url), { type: 'module' });
    worker.current = w;
    setStatus('running');
    setError(null);
    setProgress({ done: 0, total: rounds * SIM_STRATEGIES.length });
    w.onmessage = (ev: MessageEvent<SimMessage>) => {
      const m = ev.data;
      if (m.type === 'progress') setProgress({ done: m.done, total: m.total });
      else if (m.type === 'result') { setResults(m.results); setStatus('done'); stop(); }
      else { setError(m.message); setStatus('error'); stop(); }
    };
    w.onerror = (e) => { setError(e.message || 'Worker failed'); setStatus('error'); stop(); };
    const configs: SimConfig[] = SIM_STRATEGIES.map((strategyId) => ({
      strategyId, rounds, seed, baseBet: 10, startBankroll: DEFAULT_RULES.startingBankroll, rules: DEFAULT_RULES,
    }));
    const req: SimRequest = { type: 'run', configs };
    w.postMessage(req);
  }, []);

  const cancel = useCallback(() => { stop(); setStatus('cancelled'); }, []);

  return { status, progress, results, error, run, cancel };
}
