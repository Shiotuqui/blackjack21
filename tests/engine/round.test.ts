import { describe, expect, it } from 'vitest';
import { allowedActions, canDeal } from '../../src/engine/actions';
import { type GameEvent, type RoundState, initialRound, reduce } from '../../src/engine/round';
import { DEFAULT_RULES } from '../../src/engine/rules';
import { c, cs, deal4 } from '../helpers';

const R = DEFAULT_RULES;
const run = (s: RoundState, ...events: GameEvent[]) => events.reduce((acc, e) => reduce(acc, e, R), s);
const dealt = (a: string, b: string, d: string, e: string, bet = 10, bankroll = 1000) =>
  reduce(initialRound(bankroll), { type: 'DEAL', bet, cards: deal4(a, b, d, e) }, R);

describe('reduce — deal and naturals', () => {
  it('deals, debits bet, enters playerTurn', () => {
    const s = dealt('9S', '7H', '5D', 'KC');
    expect(s.phase).toBe('playerTurn');
    expect(s.bankroll).toBe(990);
    expect(s.events.filter((e) => e.type === 'cardDealt')).toHaveLength(4);
    expect(allowedActions(s, R)).toEqual(['hit', 'stand', 'double']);
  });
  it('rejects invalid bets', () => {
    expect(canDeal(initialRound(1000), 5, R)).toBe(false);
    expect(canDeal(initialRound(1000), 600, R)).toBe(false);
    expect(canDeal(initialRound(5), 10, R)).toBe(false);
    const s = reduce(initialRound(1000), { type: 'DEAL', bet: 5, cards: deal4('9S', '7H', '5D', 'KC') }, R);
    expect(s.phase).toBe('betting');
    expect(s.events[0]?.type).toBe('rejected');
  });
  it('BJ vs BJ pushes after peek (edge 1)', () => {
    let s = dealt('AS', 'AH', 'KD', '0C');
    expect(s.phase).toBe('insurance');
    s = run(s, { type: 'INSURANCE', take: false });
    expect(s.phase).toBe('roundOver');
    expect(s.roundNet).toBe(0);
    expect(s.bankroll).toBe(1000);
  });
  it('insurance pays 2:1, main loses (edge 2)', () => {
    const s = run(dealt('9S', 'AH', '9D', 'KC'), { type: 'INSURANCE', take: true });
    expect(s.phase).toBe('roundOver');
    expect(s.insuranceBet).toBe(5);
    expect(s.insuranceNet).toBe(10);
    expect(s.roundNet).toBe(0);
    expect(s.bankroll).toBe(1000);
  });
  it('lost insurance when dealer has no BJ', () => {
    let s = run(dealt('0S', 'AH', '9D', '7C'), { type: 'INSURANCE', take: true });
    expect(s.phase).toBe('playerTurn');
    s = run(s, { type: 'STAND' });
    expect(s.phase).toBe('roundOver'); // dealer soft 18 stands
    expect(s.roundNet).toBe(10 - 5);
    expect(s.bankroll).toBe(1005);
  });
  it('dealer 10 up peeks BJ without insurance', () => {
    const s = dealt('9S', 'KH', '9D', 'AC');
    expect(s.phase).toBe('roundOver');
    expect(s.holeRevealed).toBe(true);
    expect(s.roundNet).toBe(-10);
  });
  it('player BJ pays 3:2', () => {
    const s = dealt('AS', '9H', 'KD', '7C');
    expect(s.phase).toBe('roundOver');
    expect(s.roundNet).toBe(15);
    expect(s.bankroll).toBe(1015);
  });
});

describe('reduce — player and dealer turns', () => {
  it('hit to bust ends round without dealer drawing (all bust)', () => {
    const s = run(dealt('0S', '6H', '6D', '0C'), { type: 'HIT', card: c('KS') });
    expect(s.phase).toBe('roundOver');
    expect(s.dealer).toHaveLength(2);
    expect(s.roundNet).toBe(-10);
  });
  it('dealer draws to 17 and settles', () => {
    let s = run(dealt('0S', '6H', '8D', '0C'), { type: 'STAND' });
    expect(s.phase).toBe('dealerTurn');
    expect(s.holeRevealed).toBe(true);
    s = run(s, { type: 'DEALER_HIT', card: c('6S') }); // 22
    expect(s.phase).toBe('roundOver');
    expect(s.events.some((e) => e.type === 'dealerBusted')).toBe(true);
    expect(s.roundNet).toBe(10);
  });
  it('double: one card, doubled bet (edge 5)', () => {
    let s = dealt('AS', '4H', '6D', '0C');
    s = run(s, { type: 'DOUBLE', card: c('9C') });
    expect(s.hands[0]?.bet).toBe(20);
    expect(s.hands[0]?.cards).toHaveLength(3);
    expect(s.phase).toBe('dealerTurn'); // dealer 14
    s = run(s, { type: 'DEALER_HIT', card: c('3S') }); // 17
    expect(s.roundNet).toBe(-20); // 16 vs 17
    expect(s.bankroll).toBe(980);
  });
  it('split aces get one card each and lock (edge 3)', () => {
    let s = dealt('AS', '6H', 'AD', '0C');
    expect(allowedActions(s, R)).toContain('split');
    s = run(s, { type: 'SPLIT', cards: [c('KH'), c('5D')] });
    expect(s.hands).toHaveLength(2);
    expect(s.hands.every((h) => h.done && h.splitAces)).toBe(true);
    expect(s.phase).toBe('dealerTurn'); // dealer 16
    s = run(s, { type: 'DEALER_HIT', card: c('5S') }); // 21
    expect(s.results?.map((r) => r.outcome)).toEqual(['push', 'lose']); // 21 vs 21, 16 vs 21
  });
  it('split 21 pays 1:1 not 3:2', () => {
    let s = run(dealt('AS', '6H', 'AD', '0C'), { type: 'SPLIT', cards: [c('KH'), c('5D')] });
    s = run(s, { type: 'DEALER_HIT', card: c('KS') }); // dealer busts 26
    expect(s.results?.map((r) => r.net)).toEqual([10, 10]);
    expect(s.bankroll).toBe(1020);
  });
  it('resplit 8s to 4 hands max, DAS (edge 4)', () => {
    let s = dealt('8S', '6H', '8D', '0C');
    s = run(s, { type: 'SPLIT', cards: [c('8H'), c('8C')] });
    expect(s.hands).toHaveLength(2);
    s = run(s, { type: 'SPLIT', cards: [c('3D'), c('8D')] }); // hand0: 8,3 ; hand1: 8,8 ; hand2: 8,8
    expect(s.hands).toHaveLength(3);
    expect(allowedActions(s, R)).toContain('double'); // DAS on 11
    s = run(s, { type: 'DOUBLE', card: c('0S') }); // hand0 21 doubled
    expect(s.activeHand).toBe(1);
    s = run(s, { type: 'SPLIT', cards: [c('2S'), c('8S')] }); // 4 hands
    expect(s.hands).toHaveLength(4);
    s = run(s, { type: 'STAND' }); // hand1 8,2
    s = run(s, { type: 'STAND' }); // hand2 8,8
    expect(s.activeHand).toBe(3);
    expect(allowedActions(s, R)).not.toContain('split'); // 4th hand cannot split
    s = run(s, { type: 'STAND' });
    expect(s.phase).toBe('dealerTurn');
    expect(s.bankroll).toBe(1000 - 10 * 5);
  });
  it('split both bust: dealer does not draw (edge 8)', () => {
    let s = dealt('8S', '6H', '8D', '0C');
    s = run(s, { type: 'SPLIT', cards: [c('6S'), c('6D')] });
    s = run(s, { type: 'HIT', card: c('KS') });
    s = run(s, { type: 'HIT', card: c('KD') });
    expect(s.phase).toBe('roundOver');
    expect(s.dealer).toHaveLength(2);
    expect(s.roundNet).toBe(-20);
  });
  it('invalid action is rejected without state change', () => {
    const s = dealt('9S', '7H', '5D', 'KC');
    const t = reduce(s, { type: 'SPLIT', cards: [c('2S'), c('3S')] }, R);
    expect(t.events[0]?.type).toBe('rejected');
    expect(t.hands).toBe(s.hands);
  });
  it('NEW_ROUND and RESET_BANKROLL', () => {
    let s = dealt('AS', '9H', 'KD', '7C');
    s = run(s, { type: 'NEW_ROUND' });
    expect(s.phase).toBe('betting');
    expect(s.bankroll).toBe(1015);
    s = run(s, { type: 'RESET_BANKROLL', amount: 1000 });
    expect(s.bankroll).toBe(1000);
  });
  it('hole card face down until revealed', () => {
    const s = dealt('9S', '7H', '5D', 'KC');
    const hole = s.events[3];
    expect(hole).toMatchObject({ type: 'cardDealt', to: 'dealer', faceUp: false });
    expect(cs('KC')[0]?.code).toBe('KC');
  });
});
