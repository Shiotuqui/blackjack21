// QA (Quinn): verifies the app's basic-strategy recommendation against Sal's REFERENCE table
// docs/blackjack/strategy/basic-strategy.json (never src/data). Pass = 0 mismatches.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Action } from '../../src/engine/actions';
import { type Card, cardFromCode } from '../../src/engine/cards';
import { type Hand, handValue, newHand } from '../../src/engine/hand';
import { DEFAULT_RULES } from '../../src/engine/rules';
import { basicStrategy } from '../../src/strategy/basic';
import type { DecisionContext } from '../../src/strategy/types';

type Code = 'H' | 'S' | 'D' | 'Ds' | 'P';
interface Ref { dealer: string[]; hard: Record<string, Code[]>; soft: Record<string, Code[]>; pairs: Record<string, Code[]> }
const REF: Ref = JSON.parse(readFileSync(resolve(__dirname, '../../docs/blackjack/strategy/basic-strategy.json'), 'utf8'));

const SUITS = ['S', 'H', 'D', 'C'];
let si = 0;
const card = (rank: string): Card => cardFromCode(`${rank === '10' ? '0' : rank}${SUITS[si++ % 4]}`);
const upCard = (k: string): Card => card(k === '10' ? 'K' : k); // 10 column via a King
const COUNT = { running: 0, trueCount: 0, decksRemaining: 6 };

function decide(cards: Card[], up: Card, allowed: Action[]): Action {
  const hand: Hand = newHand(cards, 10);
  const ctx: DecisionContext = { hand, value: handValue(hand.cards), dealerUp: up, allowed, rules: DEFAULT_RULES, count: COUNT };
  return basicStrategy.decide(ctx);
}
const map = (code: Code, canDouble: boolean, canSplit: boolean): Action => {
  switch (code) {
    case 'H': return 'hit';
    case 'S': return 'stand';
    case 'D': return canDouble ? 'double' : 'hit';
    case 'Ds': return canDouble ? 'double' : 'stand';
    case 'P': if (canSplit) return 'split'; throw new Error('P without split');
  }
};

// Representative non-pair, ace-free hands for each hard total.
const HARD2: Record<number, string[]> = {
  5: ['2', '3'], 6: ['2', '4'], 7: ['2', '5'], 8: ['2', '6'], 9: ['2', '7'], 10: ['2', '8'], 11: ['2', '9'],
  12: ['2', '10'], 13: ['3', '10'], 14: ['4', '10'], 15: ['5', '10'], 16: ['6', '10'], 17: ['7', '10'],
  18: ['8', '10'], 19: ['9', '10'],
  // 20 and 21 have no 2-card non-pair hard hand → tested as 3-card hands only.
};
const HARD3: Record<number, string[]> = {
  6: ['2', '2', '2'], 7: ['2', '2', '3'], 8: ['2', '3', '3'], 9: ['2', '3', '4'], 10: ['2', '3', '5'],
  11: ['2', '3', '6'], 12: ['2', '3', '7'], 13: ['2', '3', '8'], 14: ['2', '3', '9'], 15: ['2', '3', '10'],
  16: ['3', '3', '10'], 17: ['3', '4', '10'], 18: ['3', '5', '10'], 19: ['4', '5', '10'], 20: ['4', '6', '10'],
  21: ['5', '6', '10'],
};
// Hard 5 can't be made from 3 ace-free cards (min 2+2+2 = 6) → covered by the 2-card test.
const SOFT2: Record<number, string[]> = { 13: ['A', '2'], 14: ['A', '3'], 15: ['A', '4'], 16: ['A', '5'], 17: ['A', '6'], 18: ['A', '7'], 19: ['A', '8'], 20: ['A', '9'] };

interface Mismatch { table: string; row: string; dealer: string; cards: string; ctx: string; expected: Action; actual: Action }
function grid(ms: Mismatch[]): string {
  return ms.map((m) => `${m.table}[${m.row}] vs ${m.dealer} (${m.cards}, ${m.ctx}): expected ${m.expected}, got ${m.actual}`).join('\n');
}

describe('basic strategy vs Sal reference table', () => {
  it('reference covers hard 5–21, soft 13–21, pairs 2–A × 10 up cards', () => {
    expect(REF.dealer).toEqual(['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A']);
    for (let t = 5; t <= 21; t++) expect(REF.hard[String(t)]).toHaveLength(10);
    for (let t = 13; t <= 21; t++) expect(REF.soft[String(t)]).toHaveLength(10);
    for (const p of ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A']) expect(REF.pairs[p]).toHaveLength(10);
  });

  it('hard totals, 2-card hands (double allowed): 0 mismatches', () => {
    const ms: Mismatch[] = [];
    for (const [t, ranks] of Object.entries(HARD2)) {
      REF.dealer.forEach((dk, i) => {
        const expected = map(REF.hard[t]![i]!, true, false);
        const cards = ranks.map(card);
        expect(handValue(cards)).toEqual({ total: Number(t), soft: false });
        const actual = decide(cards, upCard(dk), ['hit', 'stand', 'double']);
        if (actual !== expected) ms.push({ table: 'hard', row: t, dealer: dk, cards: ranks.join(','), ctx: '2 cards', expected, actual });
      });
    }
    expect(ms, grid(ms)).toEqual([]);
  });

  it('hard totals, 3-card hands (no double: D→hit, Ds→stand): 0 mismatches', () => {
    const ms: Mismatch[] = [];
    for (let t = 6; t <= 21; t++) {
      const ranks = HARD3[t]!;
      REF.dealer.forEach((dk, i) => {
        const expected = map(REF.hard[String(t)]![i]!, false, false);
        const cards = ranks.map(card);
        expect(handValue(cards)).toEqual({ total: t, soft: false });
        const actual = decide(cards, upCard(dk), ['hit', 'stand']);
        if (actual !== expected) ms.push({ table: 'hard', row: String(t), dealer: dk, cards: ranks.join(','), ctx: '3 cards', expected, actual });
      });
    }
    expect(ms, grid(ms)).toEqual([]);
  });

  it('soft 13–20, 2-card hands (double allowed): 0 mismatches', () => {
    const ms: Mismatch[] = [];
    for (const [t, ranks] of Object.entries(SOFT2)) {
      REF.dealer.forEach((dk, i) => {
        const expected = map(REF.soft[t]![i]!, true, false);
        const cards = ranks.map(card);
        expect(handValue(cards)).toEqual({ total: Number(t), soft: true });
        const actual = decide(cards, upCard(dk), ['hit', 'stand', 'double']);
        if (actual !== expected) ms.push({ table: 'soft', row: t, dealer: dk, cards: ranks.join(','), ctx: '2 cards', expected, actual });
      });
    }
    expect(ms, grid(ms)).toEqual([]);
  });

  it('soft 13–21, 3-card hands (no double: D→hit, Ds→stand): 0 mismatches', () => {
    // Soft totals built from A + two small cards (A,2,x) or A,A,x.
    const SOFT3_HANDS: Record<number, string[]> = {
      13: ['A', 'A', 'A'], // soft 13
      14: ['A', '2', 'A'], // soft 14
      15: ['A', '2', '2'], 16: ['A', '2', '3'], 17: ['A', '2', '4'], 18: ['A', '2', '5'],
      19: ['A', '2', '6'], 20: ['A', '2', '7'], 21: ['A', '2', '8'],
    };
    const ms: Mismatch[] = [];
    for (const [t, ranks] of Object.entries(SOFT3_HANDS)) {
      REF.dealer.forEach((dk, i) => {
        const expected = map(REF.soft[t]![i]!, false, false);
        const cards = ranks.map(card);
        expect(handValue(cards)).toEqual({ total: Number(t), soft: true });
        const actual = decide(cards, upCard(dk), ['hit', 'stand']);
        if (actual !== expected) ms.push({ table: 'soft', row: t, dealer: dk, cards: ranks.join(','), ctx: '3 cards', expected, actual });
      });
    }
    expect(ms, grid(ms)).toEqual([]);
  });

  it('pairs 2–A (split + double allowed): 0 mismatches', () => {
    const ms: Mismatch[] = [];
    for (const p of Object.keys(REF.pairs)) {
      REF.dealer.forEach((dk, i) => {
        const code = REF.pairs[p]![i]!;
        const expected = map(code, true, true);
        const ranks = [p, p];
        const actual = decide(ranks.map(card), upCard(dk), ['hit', 'stand', 'double', 'split']);
        if (actual !== expected) ms.push({ table: 'pairs', row: p, dealer: dk, cards: ranks.join(','), ctx: '2 cards', expected, actual });
      });
    }
    expect(ms, grid(ms)).toEqual([]);
  });

  it('10-value pairs of different ranks (K,Q) follow the pairs/hard-20 row (stand)', () => {
    for (const dk of REF.dealer) expect(decide([card('K'), card('Q')], upCard(dk), ['hit', 'stand', 'double', 'split'])).toBe('stand');
  });

  it('pair when split is not allowed (4th hand) falls back to the hard/soft row', () => {
    // 8,8 vs 10 → hard 16 → H ; A,A without split → soft 12 → hit ; 5,5 vs 6 → hard 10 D
    const i10 = REF.dealer.indexOf('10');
    expect(decide([card('8'), card('8')], upCard('10'), ['hit', 'stand', 'double'])).toBe(map(REF.hard['16']![i10]!, true, false));
    expect(decide([card('A'), card('A')], upCard('6'), ['hit', 'stand', 'double'])).toBe('hit');
    expect(decide([card('9'), card('9')], upCard('7'), ['hit', 'stand', 'double'])).toBe(map(REF.hard['18']![5]!, true, false));
  });

  it('dealer up-card 10 column is reached by 10, J, Q and K alike', () => {
    for (const r of ['10', 'J', 'Q', 'K'])
      expect(decide([card('6'), card('10')], card(r), ['hit', 'stand', 'double'])).toBe(map(REF.hard['16']![8]!, true, false));
  });
});
