// QA (Quinn): Sal's edge cases (docs/blackjack/edge-cases.md) driven through the engine reducer
// with injected cards. Rules: DEFAULT_RULES = 6D-S17-DAS-NS. Bet 10, bankroll 1000.
import { describe, expect, it, vi } from 'vitest';
import { ApiShoe } from '../../src/shoe/apiShoe';
import { allowedActions, canDeal, dealBlockReason } from '../../src/engine/actions';
import { type Card, cardFromCode } from '../../src/engine/cards';
import { cardsAreBlackjack, handValue, isBlackjack, newHand } from '../../src/engine/hand';
import { type GameEvent, type RoundState, initialRound, reduce } from '../../src/engine/round';
import { DEFAULT_RULES, type HouseRules } from '../../src/engine/rules';
import { LocalShoe } from '../../src/shoe/localShoe';
import { INITIAL_COUNT, applyEvents, hiLoTag } from '../../src/strategy/count';
import { basicStrategy } from '../../src/strategy/basic';

const R = DEFAULT_RULES;
const c = (code: string): Card => cardFromCode(code);
const cs = (...codes: string[]) => codes.map(c);
const D = (a: string, b: string, d: string, e: string): GameEvent =>
  ({ type: 'DEAL', bet: 10, cards: cs(a, b, d, e) as unknown as readonly [Card, Card, Card, Card] });

function play(events: GameEvent[], rules: HouseRules = R, bankroll = 1000): RoundState {
  let s = initialRound(bankroll);
  for (const e of events) {
    const next = reduce(s, e, rules);
    const rej = next.events.find((x) => x.type === 'rejected');
    if (rej) throw new Error(`Event ${e.type} rejected in phase ${s.phase}: ${JSON.stringify(rej)}`);
    s = next;
  }
  return s;
}
const decide = (s: RoundState) => {
  const h = s.hands[s.activeHand]!;
  return basicStrategy.decide({ hand: h, value: handValue(h.cards), dealerUp: s.dealer[0]!, allowed: allowedActions(s, R), rules: R, count: { running: 0, trueCount: 0, decksRemaining: 6 } });
};

describe('Sal edge cases (table-driven, reducer + injected cards)', () => {
  // Cases whose whole script is a list of events → assert final outcome.
  it.each([
    {
      n: 1, name: 'player BJ vs dealer BJ → push, no action',
      ev: [D('AS', 'AH', 'KD', '0C'), { type: 'INSURANCE', take: false }] as GameEvent[],
      outcomes: ['push'], roundNet: 0, bankroll: 1000,
    },
    {
      n: 2, name: 'insurance 5 taken vs dealer BJ → +10 insurance, −10 main, net 0',
      ev: [D('9S', 'AH', '9D', 'KC'), { type: 'INSURANCE', take: true }] as GameEvent[],
      outcomes: ['lose'], roundNet: 0, bankroll: 1000, insuranceNet: 10,
    },
    {
      n: 3, name: 'split aces, one card each; A+K pays 1:1 (dealer 6,10 draws 4 → 20)',
      ev: [D('AS', '6H', 'AD', '0C'), { type: 'SPLIT', cards: [c('KH'), c('5D')] }, { type: 'DEALER_HIT', card: c('4C') }] as GameEvent[],
      outcomes: ['win', 'lose'], nets: [10, -10], roundNet: 0, bankroll: 1000,
    },
    {
      n: 5, name: 'soft 17 doubled vs 4, catches 9 → hard 16, bet 20 (dealer 4,10 draws K → bust)',
      ev: [D('AS', '4H', '6D', '0C'), { type: 'DOUBLE', card: c('9C') }, { type: 'DEALER_HIT', card: c('KD') }] as GameEvent[],
      outcomes: ['win'], nets: [20], roundNet: 20, bankroll: 1020,
    },
    {
      n: 7, name: 'S17: dealer A,6 stands on soft 17 vs player 18 → win',
      ev: [D('0S', 'AH', '8D', '6C'), { type: 'INSURANCE', take: false }, { type: 'STAND' }] as GameEvent[],
      outcomes: ['win'], roundNet: 10, bankroll: 1010, dealerCards: 2,
    },
    {
      n: 8, name: 'split 8s, both bust → dealer reveals, does not draw, −20',
      ev: [D('8S', '0C', '8D', '6H'), { type: 'SPLIT', cards: [c('5D'), c('6D')] }, { type: 'HIT', card: c('0S') }, { type: 'HIT', card: c('0H') }] as GameEvent[],
      outcomes: ['bust', 'bust'], roundNet: -20, bankroll: 980, dealerCards: 2,
    },
    {
      n: 12, name: '0H counts as ten: 0H, AS is blackjack → 3:2',
      ev: [D('0H', '5C', 'AS', '9D')] as GameEvent[],
      outcomes: ['blackjack'], nets: [15], roundNet: 15, bankroll: 1015,
    },
  ])('#$n $name', (t) => {
    const s = play(t.ev);
    expect(s.phase).toBe('roundOver');
    expect(s.results!.map((r) => r.outcome)).toEqual(t.outcomes);
    if (t.nets) expect(s.results!.map((r) => r.net)).toEqual(t.nets);
    expect(s.roundNet).toBe(t.roundNet);
    expect(s.bankroll).toBe(t.bankroll);
    if (t.insuranceNet !== undefined) expect(s.insuranceNet).toBe(t.insuranceNet);
    if (t.dealerCards !== undefined) expect(s.dealer).toHaveLength(t.dealerCards);
    expect(s.holeRevealed).toBe(true);
  });

  it('#1 no player action possible after the peek (HIT rejected)', () => {
    const s = play([D('AS', 'AH', 'KD', '0C'), { type: 'INSURANCE', take: false }]);
    expect(allowedActions(s, R)).toEqual([]);
    expect(reduce(s, { type: 'HIT', card: c('2C') }, R).events[0]).toMatchObject({ type: 'rejected' });
  });

  it('#3 split aces: hands locked, no actions, A+K is not blackjack, A+5 = soft 16', () => {
    const s = play([D('AS', '6H', 'AD', '0C'), { type: 'SPLIT', cards: [c('KH'), c('5D')] }]);
    expect(s.phase).toBe('dealerTurn');
    expect(s.hands.every((h) => h.done && h.splitAces)).toBe(true);
    expect(isBlackjack(s.hands[0]!)).toBe(false);
    expect(handValue(s.hands[1]!.cards)).toEqual({ total: 16, soft: true });
  });

  it('#3b split aces drawing an ace stay unsplit (no resplit aces, no hit)', () => {
    const s = play([D('AS', '6H', 'AD', '0C'), { type: 'SPLIT', cards: [c('AC'), c('5D')] }]);
    expect(s.phase).toBe('dealerTurn');
    expect(s.hands).toHaveLength(2);
    // Even if the hand were somehow active, split must not be allowed on split aces.
    const forced: RoundState = { ...s, phase: 'playerTurn', activeHand: 0, hands: [{ ...s.hands[0]!, done: false }, s.hands[1]!] };
    expect(allowedActions(forced, R)).not.toContain('split');
    expect(allowedActions(forced, R)).not.toContain('hit');
  });

  it('#4 resplit 8s to 4 hands; 4th-hand 8,8 cannot split; DAS 8+3 may double', () => {
    let s = play([D('8S', '6H', '8D', '0C'), { type: 'SPLIT', cards: [c('8H'), c('8C')] }]);
    expect(s.hands).toHaveLength(2);
    expect(allowedActions(s, R)).toContain('split'); // 8S,8H
    s = reduce(s, { type: 'SPLIT', cards: [c('3D'), c('2S')] }, R); // → [8S,3D] [8H,2S] [8D,8C]
    expect(s.hands).toHaveLength(3);
    expect(handValue(s.hands[0]!.cards).total).toBe(11);
    expect(allowedActions(s, R)).toContain('double'); // DAS
    expect(decide(s)).toBe('double');
    s = reduce(s, { type: 'DOUBLE', card: c('0S') }, R); // 21, done
    s = reduce(s, { type: 'STAND' }, R); // 8H,2S = 10 → stand (test path)
    expect(s.activeHand).toBe(2);
    expect(allowedActions(s, R)).toContain('split');
    s = reduce(s, { type: 'SPLIT', cards: [c('8S'), c('8H')] }, R); // → 4 hands, hand 2 = 8D,8S
    expect(s.hands).toHaveLength(4);
    expect(allowedActions(s, R)).not.toContain('split');
    expect(reduce(s, { type: 'SPLIT', cards: [c('2C'), c('3C')] }, R).events[0]).toMatchObject({ type: 'rejected' });
    expect(decide(s)).toBe('stand'); // plays as hard 16 vs 6
    expect(s.bankroll).toBe(1000 - 10 * 4 - 10); // 4 hands + one double
  });

  it('#5 strategy says double soft 17 vs 4; doubled hand gets exactly one card', () => {
    const s0 = play([D('AS', '4H', '6D', '0C')]);
    expect(decide(s0)).toBe('double');
    const s = reduce(s0, { type: 'DOUBLE', card: c('9C') }, R);
    expect(s.hands[0]).toMatchObject({ bet: 20, doubled: true, done: true });
    expect(handValue(s.hands[0]!.cards)).toEqual({ total: 16, soft: false });
    expect(s.phase).toBe('dealerTurn');
  });

  it.each([
    { cards: ['AS', 'AH', '9D'], total: 21, soft: true },
    { cards: ['AS', 'AH', 'AD', 'AC', '6S'], total: 20, soft: true },
    { cards: ['AS', '6H'], total: 17, soft: true },
    { cards: ['AS', '6H', '9C'], total: 16, soft: false },
    { cards: ['0H', 'AS'], total: 21, soft: true },
  ])('#6 handValue($cards) = $total soft=$soft', ({ cards, total, soft }) => {
    expect(handValue(cs(...cards))).toEqual({ total, soft });
  });

  it('#6 neither A,A,9 nor A,A,A,A,6 is blackjack', () => {
    expect(isBlackjack(newHand(cs('AS', 'AH', '9D'), 10))).toBe(false);
    expect(isBlackjack(newHand(cs('AS', 'AH', 'AD', 'AC', '6S'), 10))).toBe(false);
    expect(isBlackjack(newHand(cs('AS', 'KD'), 10, true))).toBe(false); // after split
  });

  it('#7 H17 variant: dealer A,6 must hit', () => {
    const h17 = { ...R, dealerHitsSoft17: true };
    const s = play([D('0S', 'AH', '8D', '6C'), { type: 'INSURANCE', take: false }, { type: 'STAND' }], h17);
    expect(s.phase).toBe('dealerTurn');
  });

  it('#9 cut card: shoe keeps dealing past the cut (round finishes), flags shuffle, reshuffle restores 312', () => {
    const shoe = new LocalShoe({ decks: 6, seed: 9 });
    shoe.drawSync(312 - 78);
    expect(shoe.needsShuffle(R.penetration)).toBe(false); // exactly 78 left = at cut, not past
    shoe.drawSync(1);
    expect(shoe.needsShuffle(R.penetration)).toBe(true);
    expect(shoe.drawSync(10)).toHaveLength(10); // mid-round draws still served from same shoe
    shoe.shuffleSync();
    expect(shoe.remaining).toBe(312);
    expect(shoe.needsShuffle(R.penetration)).toBe(false);
  });

  it('#9 full shoe Hi-Lo running count is exactly 0', () => {
    const shoe = new LocalShoe({ decks: 6, seed: 3 });
    const total = shoe.drawSync(312).reduce((a, x) => a + hiLoTag(x.rank), 0);
    expect(total).toBe(0);
  });

  it('#11 bankroll 5 < minBet 10: cannot deal; reason shown; reset to 1000 allowed', () => {
    const s = initialRound(5);
    expect(canDeal(s, 10, R)).toBe(false);
    expect(canDeal(s, 5, R)).toBe(false);
    expect(dealBlockReason(5, 10, R)).not.toBeNull();
    const reset = reduce(s, { type: 'RESET_BANKROLL', amount: R.startingBankroll }, R);
    expect(reset.bankroll).toBe(1000);
    expect(canDeal(reset, 10, R)).toBe(true);
    expect(canDeal(reset, 501, R)).toBe(false);
  });

  it('#12 0H parses as ten, Hi-Lo −1', () => {
    const t = c('0H');
    expect(t.rank).toBe('10');
    expect(hiLoTag(t.rank)).toBe(-1);
    expect(cardsAreBlackjack(cs('0H', 'AS'))).toBe(true);
    const counted = applyEvents(INITIAL_COUNT, [{ type: 'cardDealt', to: 'player', handIndex: 0, card: t, faceUp: true }]);
    expect(counted.running).toBe(-1);
  });

  it('extra: dealer 10 up with BJ peeks → round over immediately, no insurance phase', () => {
    const s = play([D('9S', 'KH', '9D', 'AC')]);
    expect(s.phase).toBe('roundOver');
    expect(s.results!.map((r) => r.outcome)).toEqual(['lose']);
    expect(s.roundNet).toBe(-10);
  });

  it('extra: dealer 10 up without BJ → no insurance phase, player acts', () => {
    expect(play([D('9S', 'KH', '9D', '7C')]).phase).toBe('playerTurn');
  });

  it('extra: hole card is not counted until revealed', () => {
    const s = play([D('9S', 'KH', '9D', '5C')]);
    const counted = applyEvents(INITIAL_COUNT, s.events);
    expect(counted).toEqual({ running: -1, seen: 3 }); // 9,K,9 → 0−1+0
  });

  it('extra: double on 3+ cards is not allowed (D→hit, Ds→stand)', () => {
    let s = play([D('2S', '5H', '3D', '0C'), { type: 'HIT', card: c('6C') }]); // 11 on 3 cards
    expect(allowedActions(s, R)).not.toContain('double');
    expect(decide(s)).toBe('hit');
    expect(reduce(s, { type: 'DOUBLE', card: c('9C') }, R).events[0]).toMatchObject({ type: 'rejected' });
    s = play([D('AS', '5H', '2D', '0C'), { type: 'HIT', card: c('5C') }]); // A,2,5 soft 18 vs 5 → Ds → stand
    expect(decide(s)).toBe('stand');
  });

  it('extra: illegal events are rejected without state change', () => {
    const s0 = initialRound(1000);
    for (const e of [{ type: 'HIT', card: c('2C') }, { type: 'STAND' }, { type: 'INSURANCE', take: true }, { type: 'DEALER_HIT', card: c('2C') }, { type: 'NEW_ROUND' }] as GameEvent[]) {
      const s = reduce(s0, e, R);
      expect(s.events[0]).toMatchObject({ type: 'rejected' });
      expect({ ...s, events: [] }).toEqual({ ...s0, events: [] });
    }
    expect(reduce(s0, { ...(D('2S', '3S', '4S', '5S') as object), bet: 7 } as GameEvent, R).events[0]).toMatchObject({ type: 'rejected' });
  });

  it('extra: 21 on hit auto-stands; player 21 (3 cards) vs dealer 10,7 wins', () => {
    const s = play([D('5S', '0H', '6D', '7C'), { type: 'HIT', card: c('KC') }]);
    expect(s.phase).toBe('roundOver');
    expect(s.results![0]).toMatchObject({ outcome: 'win', net: 10 });
  });

  describe('#10 API failures (mocked fetch)', () => {
    const json = (o: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(o), { status }));
    const card = (code: string) => ({ code, image: `https://x/${code}.png` });

    it('success:false with partial cards → reshuffle + full redraw, never a partial hand; no /pile/ calls', async () => {
      let draws = 0;
      const urls: string[] = [];
      const fetchFn = vi.fn((url: string) => {
        urls.push(url);
        if (url.includes('new/shuffle')) return json({ success: true, deck_id: 'd1', remaining: 312 });
        if (url.includes('/shuffle/')) return json({ success: true, deck_id: 'd1', remaining: 312 });
        draws++;
        if (draws === 1) return json({ success: false, deck_id: 'd1', cards: [card('KS')], remaining: 0, error: 'Not enough cards remaining to draw 4 additional' });
        return json({ success: true, deck_id: 'd1', cards: ['2S', '3S', '4S', '0D'].map(card), remaining: 308 });
      });
      const s = new ApiShoe({ decks: 6, fetchFn: fetchFn as unknown as typeof fetch, backoffMs: [0, 0] });
      const got = await s.draw(4);
      expect(got.map((x) => x.code)).toEqual(['2S', '3S', '4S', '0D']);
      expect(got[3]!.rank).toBe('10');
      expect(urls.some((u) => u.includes('/pile/'))).toBe(false);
    });

    it('404 deck → creates a new shoe once and continues', async () => {
      let created = 0;
      const fetchFn = vi.fn((url: string) => {
        if (url.includes('new/shuffle')) { created++; return json({ success: true, deck_id: `d${created}`, remaining: 312 }); }
        if (url.includes('/d1/')) return json({ success: false, error: 'Deck ID does not exist.' }, 404);
        return json({ success: true, cards: [card('AS')], remaining: 311 });
      });
      const s = new ApiShoe({ decks: 6, fetchFn: fetchFn as unknown as typeof fetch, backoffMs: [0, 0] });
      const got = await s.draw(1);
      expect(got[0]!.code).toBe('AS');
      expect(created).toBe(2);
    });

    it('persistent success:false → surfaces an error (rejects), does not return partial cards', async () => {
      const fetchFn = vi.fn((url: string) => {
        if (url.includes('shuffle')) return json({ success: true, deck_id: 'd1', remaining: 312 });
        return json({ success: false, cards: [card('KS')], remaining: 0, error: 'nope' });
      });
      const s = new ApiShoe({ decks: 6, fetchFn: fetchFn as unknown as typeof fetch, backoffMs: [0, 0] });
      await expect(s.draw(2)).rejects.toThrow();
    });
  });
});

