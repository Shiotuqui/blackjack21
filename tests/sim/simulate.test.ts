import { describe, expect, it } from 'vitest';
import { DEFAULT_RULES } from '../../src/engine/rules';
import { type SimConfig, runSimulation } from '../../src/sim/simulate';

const cfg = (strategyId: SimConfig['strategyId'], rounds: number, seed = 7): SimConfig => ({
  strategyId, rounds, seed, baseBet: 10, startBankroll: 1000, rules: DEFAULT_RULES,
});

describe('runSimulation', () => {
  it('same seed ⇒ identical result', () => {
    const a = runSimulation(cfg('basic', 2000));
    const b = runSimulation(cfg('basic', 2000));
    expect({ ...a, ms: 0 }).toEqual({ ...b, ms: 0 });
  });
  it('curve ≤ 501 points and stats are sane', () => {
    const r = runSimulation(cfg('hiLo', 5000));
    expect(r.curve.length).toBeLessThanOrEqual(501);
    expect(r.handsPlayed).toBeGreaterThanOrEqual(5000);
    expect(r.wins + r.pushes + r.losses).toBe(r.handsPlayed);
  });
  it('basic strategy edge near −0.4% and beats never-bust (100k)', () => {
    const basic = runSimulation(cfg('basic', 100_000, 2026));
    const naive = runSimulation(cfg('neverBust', 100_000, 2026));
    expect(basic.edgePct).toBeGreaterThan(-1.4);
    expect(basic.edgePct).toBeLessThan(0.6);
    expect(naive.edgePct).toBeLessThan(basic.edgePct);
    expect(basic.ms).toBeLessThan(10_000);
  }, 30_000);
});
