import { describe, expect, it } from 'vitest';
import { dealerShouldHit } from '../../src/engine/dealer';
import { DEFAULT_RULES, parseHouseRules } from '../../src/engine/rules';
import { settleHand, settleInsurance } from '../../src/engine/settle';
import { cs, hand } from '../helpers';

const R = DEFAULT_RULES;

describe('rules', () => {
  it('maps Sal\'s house-rules.json', () => {
    expect(R).toMatchObject({
      decks: 6, penetration: 0.75, dealerHitsSoft17: false, blackjackPayout: 1.5, doubleAfterSplit: true,
      maxSplitHands: 4, resplitAces: false, hitSplitAces: false, surrender: false, insurance: true,
      dealerPeeks: true, minBet: 10, maxBet: 500, startingBankroll: 1000,
    });
  });
  it('throws on invalid input', () => {
    expect(() => parseHouseRules(null)).toThrow();
    expect(() => parseHouseRules({ decks: 6 })).toThrow();
  });
});

describe('dealer S17', () => {
  it('stands on soft 17 (edge 7), hits 16', () => {
    expect(dealerShouldHit(cs('AH', '6C'), R)).toBe(false);
    expect(dealerShouldHit(cs('0H', '6C'), R)).toBe(true);
    expect(dealerShouldHit(cs('0H', '7C'), R)).toBe(false);
  });
  it('H17 variant hits soft 17', () => {
    expect(dealerShouldHit(cs('AH', '6C'), { ...R, dealerHitsSoft17: true })).toBe(true);
  });
});

describe('settleHand', () => {
  it('blackjack pays 3:2, floored', () => {
    expect(settleHand(hand(['AS', 'KD'], 10), cs('9C', '8D'), R).net).toBe(15);
    expect(settleHand(hand(['AS', 'KD'], 25), cs('9C', '8D'), R).net).toBe(37);
  });
  it('BJ vs BJ push (edge 1)', () => {
    expect(settleHand(hand(['AS', 'KD']), cs('AH', '0C'), R)).toMatchObject({ outcome: 'push', net: 0 });
  });
  it('split 21 pays 1:1 (edge 3)', () => {
    expect(settleHand(hand(['AS', 'KH'], 10, true), cs('6H', '0C', '8D'), R)).toMatchObject({ outcome: 'win', net: 10 });
  });
  it('doubled hand settles on doubled bet', () => {
    const h = { ...hand(['5S', '6D', '0C'], 20), doubled: true };
    expect(settleHand(h, cs('0H', '7C'), R).net).toBe(20);
  });
  it('bust loses even if dealer busts', () => {
    expect(settleHand(hand(['0S', '6D', '0C']), cs('0H', '6C', '0D'), R)).toMatchObject({ outcome: 'bust', net: -10 });
  });
  it('win / push / lose', () => {
    expect(settleHand(hand(['0S', '9D']), cs('0H', '8C'), R).outcome).toBe('win');
    expect(settleHand(hand(['0S', '8D']), cs('0H', '8C'), R).outcome).toBe('push');
    expect(settleHand(hand(['0S', '7D']), cs('0H', '8C'), R).outcome).toBe('lose');
    expect(settleHand(hand(['0S', '7D', '4C']), cs('AH', '0C'), R).outcome).toBe('lose');
  });
  it('insurance 2:1', () => {
    expect(settleInsurance(5, true)).toBe(10);
    expect(settleInsurance(5, false)).toBe(-5);
    expect(settleInsurance(0, true)).toBe(0);
  });
});
