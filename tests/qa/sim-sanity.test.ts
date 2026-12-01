// QA (Quinn): simulator sanity vs Sal's docs/blackjack/expected-values.md.
// Basic strategy, flat bet, default rules (6D S17 DAS NS), fixed seed. ~1.5M rounds ≈ 5 s.
import { describe, expect, it } from 'vitest';
import { DEFAULT_RULES } from '../../src/engine/rules';
import { type SimConfig, type SimResult, runSimulation } from '../../src/sim/simulate';

const ROUNDS = 1_500_000;
const SEED = 20261201;
const cfg = (rounds: number, seed: number): SimConfig => ({
  strategyId: 'basic', rounds, seed, baseBet: 10, startBankroll: 1000, rules: DEFAULT_RULES,
});

// Sal: house edge ≈ 0.42%; tolerance ±0.30% abs at 1M hands (≈2.5σ, σ ≈ 1.15/√N).
// At 1.5M rounds σ ≈ 0.094%, so Sal's ±0.30% (≈3.2σ) is kept as-is (not widened).
const EDGE_REF = -0.42;
const EDGE_TOL = 0.3;
// Sal: player blackjack frequency 4.75% ±0.10%. SimResult.blackjacks counts only BJ hands that
// were PAID (outcome 'blackjack'); player BJ vs dealer BJ is a push. Derived from Sal's 6-deck figure:
// P(dealer BJ | player A+10) = 2·(23/310)·(95/309) ≈ 4.56%  →  4.75% × (1 − 0.0456) ≈ 4.53%.
const BJ_PAID_REF = 4.75 * (1 - 2 * (23 / 310) * (95 / 309));
const BJ_TOL = 0.1;
// Sal: std. deviation per hand ≈ 1.15 units ±0.03; push ≈ 8.5% ±0.3 (see report for W/L note).
const SD_REF = 1.15;
const SD_TOL = 0.03;
const PUSH_REF = 8.5;
const PUSH_TOL = 0.3;

describe('simulation sanity (basic, flat, fixed seed)', () => {
  let r: SimResult;
  it(`runs ${ROUNDS.toLocaleString('en-US')} rounds`, () => {
    r = runSimulation(cfg(ROUNDS, SEED));
    expect(r.rounds).toBe(ROUNDS);
    expect(r.wins + r.pushes + r.losses).toBe(r.handsPlayed);
    expect(r.handsPlayed).toBeGreaterThan(ROUNDS); // splits add hands
    expect(r.totalInitialBet).toBe(ROUNDS * 10);
    // eslint-disable-next-line no-console
    console.info(
      `[sim-sanity] edge=${r.edgePct.toFixed(3)}% bjPaid=${((100 * r.blackjacks) / r.rounds).toFixed(3)}% ` +
        `sd=${(r.stdErrPerRound * Math.sqrt(r.rounds)).toFixed(3)} W/P/L(hands)=${((100 * r.wins) / r.handsPlayed).toFixed(2)}/` +
        `${((100 * r.pushes) / r.handsPlayed).toFixed(2)}/${((100 * r.losses) / r.handsPlayed).toFixed(2)} ms=${r.ms}`,
    );
  }, 20_000);

  it(`house edge within ${EDGE_REF}% ± ${EDGE_TOL}%`, () => {
    expect(Math.abs(r.edgePct - EDGE_REF)).toBeLessThanOrEqual(EDGE_TOL);
  });

  it(`paid blackjack rate within ${BJ_PAID_REF.toFixed(2)}% ± ${BJ_TOL}% (Sal 4.75% minus BJ-vs-BJ pushes)`, () => {
    expect(Math.abs((100 * r.blackjacks) / r.rounds - BJ_PAID_REF)).toBeLessThanOrEqual(BJ_TOL);
  });

  it(`std. deviation per round within ${SD_REF} ± ${SD_TOL} units`, () => {
    const sd = r.stdErrPerRound * Math.sqrt(r.rounds);
    expect(Math.abs(sd - SD_REF)).toBeLessThanOrEqual(SD_TOL);
  });

  it(`push rate (per hand) within ${PUSH_REF}% ± ${PUSH_TOL}%`, () => {
    expect(Math.abs((100 * r.pushes) / r.handsPlayed - PUSH_REF)).toBeLessThanOrEqual(PUSH_TOL);
  });

  it('determinism: same seed → identical result; different seed → different result', () => {
    const a = runSimulation(cfg(100_000, 42));
    const b = runSimulation(cfg(100_000, 42));
    const c = runSimulation(cfg(100_000, 43));
    expect({ ...a, ms: 0 }).toEqual({ ...b, ms: 0 });
    expect(c.net).not.toBe(a.net);
  }, 20_000);
});
