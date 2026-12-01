import { describe, expect, it } from 'vitest';
import type { Action } from '../../src/engine/actions';
import { handValue } from '../../src/engine/hand';
import { DEFAULT_RULES } from '../../src/engine/rules';
import table from '../../src/data/basic-strategy.json';
import { lookupCode, recommend, resolveCode } from '../../src/strategy/basic';
import { INITIAL_COUNT, applyEvents, hiLoTag, snapshot } from '../../src/strategy/count';
import { whyHint } from '../../src/strategy/hints';
import { hiLoUnits } from '../../src/strategy/hiLo';
import { neverBustStrategy } from '../../src/strategy/neverBust';
import { shoeCodes, cardFromCode } from '../../src/engine/cards';
import { c, hand } from '../helpers';

const ALL: Action[] = ['hit', 'stand', 'double', 'split'];
const ctx = (codes: string[], up: string, allowed: readonly Action[] = ALL, fromSplit = false) => {
  const h = hand(codes, 10, fromSplit);
  return { hand: h, value: handValue(h.cards), dealerUp: c(up), allowed, rules: DEFAULT_RULES,
    count: { running: 0, trueCount: 0, decksRemaining: 6 } };
};

describe('basic strategy lookup (array rows aligned to table.dealer)', () => {
  it('dealer columns are 2..10,A', () => expect(table.dealer).toEqual(['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A']));
  it('known cells', () => {
    expect(lookupCode(hand(['0S', '6D']), c('0H')).code).toBe('H'); // 16 v 10
    expect(lookupCode(hand(['0S', '6D']), c('6H')).code).toBe('S'); // 16 v 6
    expect(lookupCode(hand(['0S', '2D']), c('3H')).code).toBe('H'); // 12 v 3
    expect(lookupCode(hand(['6S', '5D']), c('AH')).code).toBe('H'); // 11 v A (S17)
    expect(lookupCode(hand(['AS', '7D']), c('3H')).code).toBe('Ds'); // soft 18 v 3
    expect(lookupCode(hand(['AS', '7D']), c('9H')).code).toBe('H');
    expect(lookupCode(hand(['9S', '9D']), c('7H')).code).toBe('S');
    expect(lookupCode(hand(['KS', 'QD']), c('6H'))).toMatchObject({ code: 'S', table: 'pairs', rowKey: '10' });
    expect(lookupCode(hand(['8S', '8D']), c('AH')).code).toBe('P');
    expect(lookupCode(hand(['2S', '2D']), c('KH')).dealerKey).toBe('10');
  });
  it('every cell resolves for every hand/up combination', () => {
    const ups = ['2S', '3S', '4S', '5S', '6S', '7S', '8S', '9S', 'KS', 'AS'];
    const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
    for (const a of ranks) for (const b of ranks) for (const up of ups) {
      expect(() => lookupCode(hand([`${a}H`, `${b}D`]), c(up))).not.toThrow();
    }
    expect(lookupCode(hand(['2S', '2D', '0C', '9H']), c('5S')).table).toBe('hard'); // 23 → clamped row 21
  });
  it('resolveCode fallbacks', () => {
    expect(resolveCode('D', ['hit', 'stand'])).toBe('hit');
    expect(resolveCode('Ds', ['hit', 'stand'])).toBe('stand');
    expect(resolveCode('P', ['hit', 'stand', 'split'])).toBe('split');
  });
  it('P without split falls back to totals; 3-card double → hit', () => {
    expect(recommend(ctx(['8S', '8D'], '0H', ['hit', 'stand'])).action).toBe('hit'); // hard 16 v 10
    expect(recommend(ctx(['AS', 'AD'], '6H', ['hit', 'stand'])).table).toBe('soft');
    expect(recommend(ctx(['2S', '3D', '6C'], '6H', ['hit', 'stand'])).action).toBe('hit');
  });
  it('why hints are non-empty strings', () => {
    expect(whyHint(recommend(ctx(['8S', '8D'], '0H')))).toMatch(/16/);
    expect(whyHint(recommend(ctx(['6S', '5D'], '6H')))).toMatch(/11/);
  });
});

describe('Hi-Lo count', () => {
  it('tags', () => {
    expect(hiLoTag('2')).toBe(1); expect(hiLoTag('6')).toBe(1);
    expect(hiLoTag('7')).toBe(0); expect(hiLoTag('9')).toBe(0);
    expect(hiLoTag('10')).toBe(-1); expect(hiLoTag('K')).toBe(-1); expect(hiLoTag('A')).toBe(-1);
  });
  it('full shoe sums to 0', () => {
    const events = shoeCodes(6).map((code) => ({ type: 'cardDealt' as const, to: 'player' as const, handIndex: 0, card: cardFromCode(code), faceUp: true }));
    expect(applyEvents(INITIAL_COUNT, events).running).toBe(0);
  });
  it('face-down hole card is not counted until revealed', () => {
    const s = applyEvents(INITIAL_COUNT, [{ type: 'cardDealt', to: 'dealer', handIndex: 0, card: c('5S'), faceUp: false }]);
    expect(s.running).toBe(0);
    expect(applyEvents(s, [{ type: 'holeRevealed', card: c('5S') }]).running).toBe(1);
  });
  it('true count and ramp', () => {
    expect(snapshot({ running: 6, seen: 0 }, 156).trueCount).toBe(2);
    expect([0, 1.9, 2, 3.5, 4, 7].map(hiLoUnits)).toEqual([1, 1, 2, 4, 6, 8]);
  });
  it('never bust', () => {
    expect(neverBustStrategy.decide(ctx(['0S', '2D'], '0H'))).toBe('stand');
    expect(neverBustStrategy.decide(ctx(['AS', '6D'], '0H'))).toBe('hit');
    expect(neverBustStrategy.decide(ctx(['5S', '6D'], '6H'))).toBe('hit');
  });
});
