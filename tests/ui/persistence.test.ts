// Q-1: a reload mid-round must forfeit the stakes already placed, not refund them.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type GameEvent, type RoundState, initialRound, reduce } from '../../src/engine/round';
import { DEFAULT_RULES } from '../../src/engine/rules';
import { persistBankroll, restoreRound } from '../../src/ui/table/persistence';
import { cs, deal4 } from '../helpers';

const R = DEFAULT_RULES;
const run = (s: RoundState, ...events: GameEvent[]) => events.reduce((acc, e) => reduce(acc, e, R), s);
const dealt = (a: string, b: string, d: string, e: string) =>
  reduce(initialRound(1000), { type: 'DEAL', bet: 10, cards: deal4(a, b, d, e) }, R);
/** What the hook does: persist after every state change, then "reload". */
const reloadAfter = (s: RoundState) => { persistBankroll(s.bankroll); return restoreRound().bankroll; };

describe('bankroll persistence across reload', () => {
  const orig = globalThis.localStorage;
  beforeEach(() => {
    const m = new Map<string, string>();
    globalThis.localStorage = {
      getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k), clear: () => m.clear(), key: () => null, get length() { return m.size; },
    } as Storage;
  });
  afterEach(() => { globalThis.localStorage = orig; });

  it('fresh load uses the starting bankroll', () => {
    expect(restoreRound().bankroll).toBe(R.startingBankroll);
    expect(restoreRound().phase).toBe('betting');
  });
  it('reload after DEAL forfeits the bet', () => {
    const s = dealt('9S', '7H', '6D', 'KC');
    expect(s.phase).toBe('playerTurn');
    expect(reloadAfter(s)).toBe(990);
  });
  it('reload after DOUBLE forfeits both stakes', () => {
    const s = run(dealt('9S', '7H', '2D', '5C'), { type: 'DOUBLE', card: cs('5H')[0]! });
    expect(s.phase).toBe('dealerTurn');
    expect(reloadAfter(s)).toBe(980);
  });
  it('reload after SPLIT forfeits both hands', () => {
    const s = run(dealt('8S', '7H', '8D', 'KC'), { type: 'SPLIT', cards: cs('2C', '3C') as unknown as readonly [never, never] });
    expect(s.hands).toHaveLength(2);
    expect(reloadAfter(s)).toBe(980);
  });
  it('reload after taking insurance forfeits bet + insurance', () => {
    const s = run(dealt('9S', 'AH', '9D', '5C'), { type: 'INSURANCE', take: true });
    expect(s.phase).toBe('playerTurn');
    expect(reloadAfter(s)).toBe(985);
  });
  it('settled round persists the settled bankroll', () => {
    const s = run(dealt('KS', '7H', '0D', '0C'), { type: 'STAND' });
    expect(s.phase).toBe('roundOver');
    expect(reloadAfter(s)).toBe(1010);
  });
});
