import { describe, expect, it } from 'vitest';
import { cardFromCode, cardName, rankValue, shoeCodes } from '../../src/engine/cards';
import { handValue, isBlackjack, isBust, pairRank } from '../../src/engine/hand';
import { cs, hand } from '../helpers';

describe('cards', () => {
  it('parses 0 as ten (edge 12)', () => {
    expect(cardFromCode('0H')).toEqual({ code: '0H', rank: '10', suit: 'H' });
    expect(rankValue('10')).toBe(10);
  });
  it('throws on jokers and garbage', () => {
    expect(() => cardFromCode('X1')).toThrow();
    expect(() => cardFromCode('1S')).toThrow();
    expect(() => cardFromCode('AZ')).toThrow();
  });
  it('face values and ace', () => {
    expect(rankValue('K')).toBe(10);
    expect(rankValue('A')).toBe(11);
  });
  it('shoeCodes has 52 × decks unique-per-deck codes', () => {
    const codes = shoeCodes(6);
    expect(codes).toHaveLength(312);
    expect(new Set(codes).size).toBe(52);
  });
  it('names cards', () => expect(cardName(cardFromCode('KS'))).toBe('King of Spades'));
});

describe('handValue', () => {
  it('hard and soft totals', () => {
    expect(handValue(cs('9S', '7D'))).toEqual({ total: 16, soft: false });
    expect(handValue(cs('AS', '6D'))).toEqual({ total: 17, soft: true });
    expect(handValue(cs('AS', '6D', '9C'))).toEqual({ total: 16, soft: false }); // edge 5
  });
  it('multiple aces (edge 6)', () => {
    expect(handValue(cs('AS', 'AH', '9D'))).toEqual({ total: 21, soft: true });
    expect(handValue(cs('AS', 'AH', 'AD', 'AC', '6S'))).toEqual({ total: 20, soft: true });
    expect(handValue(cs('AS', 'AH'))).toEqual({ total: 12, soft: true });
  });
  it('blackjack only on 2 unsplit cards', () => {
    expect(isBlackjack(hand(['0H', 'AS']))).toBe(true);
    expect(isBlackjack(hand(['AS', 'KH'], 10, true))).toBe(false);
    expect(isBlackjack(hand(['AS', 'AH', '9D']))).toBe(false);
  });
  it('bust', () => {
    expect(isBust(cs('KS', 'QS', '2C'))).toBe(true);
    expect(isBust(cs('KS', 'AS', 'QC'))).toBe(false);
  });
  it('pairRank maps faces to 10', () => {
    expect(pairRank(hand(['KS', 'QD']))).toBe('10');
    expect(pairRank(hand(['AS', 'AD']))).toBe('A');
    expect(pairRank(hand(['8S', '8D']))).toBe('8');
    expect(pairRank(hand(['8S', '9D']))).toBeNull();
  });
});
