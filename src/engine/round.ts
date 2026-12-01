import { allowedActions, canDeal } from './actions';
import type { Card } from './cards';
import { dealerShouldHit } from './dealer';
import { type Hand, cardsAreBlackjack, handValue, isBlackjack, isBust, newHand, pairRank } from './hand';
import type { HouseRules } from './rules';
import { type HandResult, settleHand, settleInsurance } from './settle';

export type Phase = 'betting' | 'insurance' | 'playerTurn' | 'dealerTurn' | 'roundOver';

export interface RoundState {
  readonly phase: Phase;
  readonly hands: readonly Hand[];
  readonly activeHand: number;
  readonly dealer: readonly Card[]; // [up, hole, ...hits]
  readonly holeRevealed: boolean;
  readonly insuranceBet: number;
  readonly bankroll: number;
  readonly results: readonly HandResult[] | null;
  readonly insuranceNet: number;
  readonly roundNet: number;
  readonly events: readonly UiEvent[]; // emitted by the LAST transition only
}

export type GameEvent =
  | { type: 'DEAL'; bet: number; cards: readonly [Card, Card, Card, Card] } // player, dealerUp, player, hole
  | { type: 'INSURANCE'; take: boolean }
  | { type: 'HIT'; card: Card }
  | { type: 'STAND' }
  | { type: 'DOUBLE'; card: Card }
  | { type: 'SPLIT'; cards: readonly [Card, Card] }
  | { type: 'DEALER_HIT'; card: Card }
  | { type: 'NEW_ROUND' }
  | { type: 'RESET_BANKROLL'; amount: number };

export type UiEvent =
  | { type: 'cardDealt'; to: 'player' | 'dealer'; handIndex: number; card: Card; faceUp: boolean }
  | { type: 'holeRevealed'; card: Card }
  | { type: 'handSplit'; handIndex: number }
  | { type: 'handDoubled'; handIndex: number }
  | { type: 'handBusted'; handIndex: number }
  | { type: 'blackjack'; who: 'player' | 'dealer' }
  | { type: 'dealerBusted' }
  | { type: 'roundSettled'; results: readonly HandResult[]; roundNet: number }
  | { type: 'rejected'; reason: string };

export function initialRound(bankroll: number): RoundState {
  return {
    phase: 'betting',
    hands: [],
    activeHand: 0,
    dealer: [],
    holeRevealed: false,
    insuranceBet: 0,
    bankroll,
    results: null,
    insuranceNet: 0,
    roundNet: 0,
    events: [],
  };
}

type Mut = { -readonly [K in keyof RoundState]: RoundState[K] } & { events: UiEvent[] };

function reject(s: RoundState, reason: string): RoundState {
  return { ...s, events: [{ type: 'rejected', reason }] };
}

function replaceHand(hands: readonly Hand[], i: number, h: Hand): Hand[] {
  const out = hands.slice();
  out[i] = h;
  return out;
}

function revealHole(m: Mut): void {
  if (m.holeRevealed) return;
  m.holeRevealed = true;
  const hole = m.dealer[1];
  if (hole) m.events.push({ type: 'holeRevealed', card: hole });
}

function settle(m: Mut, r: HouseRules): void {
  revealHole(m);
  const results = m.hands.map((h, i) => settleHand(h, m.dealer, r, i));
  const dealerBj = cardsAreBlackjack(m.dealer.slice(0, 2));
  const insuranceNet = settleInsurance(m.insuranceBet, dealerBj);
  const handsNet = results.reduce((a, x) => a + x.net, 0);
  const returned = m.hands.reduce((a, h, i) => a + h.bet + (results[i]?.net ?? 0), 0);
  m.bankroll = m.bankroll + returned + (m.insuranceBet > 0 ? m.insuranceBet + insuranceNet : 0);
  m.results = results;
  m.insuranceNet = insuranceNet;
  m.roundNet = handsNet + insuranceNet;
  m.phase = 'roundOver';
  m.events.push({ type: 'roundSettled', results, roundNet: m.roundNet });
}

/** Peek / naturals after the deal (or after the insurance decision). */
function afterDeal(m: Mut, r: HouseRules): void {
  const up = m.dealer[0];
  const tenOrAce = up !== undefined && (up.rank === 'A' || handValue([up]).total === 10);
  const dealerBj = cardsAreBlackjack(m.dealer.slice(0, 2));
  const hand = m.hands[0];
  if (r.dealerPeeks && tenOrAce && dealerBj) {
    revealHole(m);
    m.events.push({ type: 'blackjack', who: 'dealer' });
    if (hand && isBlackjack(hand)) m.events.push({ type: 'blackjack', who: 'player' });
    settle(m, r);
    return;
  }
  if (hand && isBlackjack(hand)) {
    m.events.push({ type: 'blackjack', who: 'player' });
    settle(m, r);
    return;
  }
  m.phase = 'playerTurn';
  m.activeHand = 0;
}

function enterDealerTurn(m: Mut, r: HouseRules): void {
  revealHole(m);
  const allBust = m.hands.every((h) => isBust(h.cards));
  if (allBust || !dealerShouldHit(m.dealer, r)) settle(m, r);
  else m.phase = 'dealerTurn';
}

/** Marks 21/bust hands done, then moves to the next open hand or the dealer. */
function advance(m: Mut, r: HouseRules): void {
  for (let i = m.activeHand; i < m.hands.length; i++) {
    const h = m.hands[i] as Hand;
    if (!h.done && handValue(h.cards).total >= 21) m.hands = replaceHand(m.hands, i, { ...h, done: true });
    const cur = m.hands[i] as Hand;
    if (!cur.done) {
      m.activeHand = i;
      m.phase = 'playerTurn';
      return;
    }
  }
  enterDealerTurn(m, r);
}

function start(s: RoundState): Mut {
  return { ...s, hands: s.hands.slice(), dealer: s.dealer.slice(), events: [] } as Mut;
}

export function reduce(s: RoundState, e: GameEvent, r: HouseRules): RoundState {
  switch (e.type) {
    case 'DEAL': {
      if (!canDeal(s, e.bet, r)) return reject(s, 'Cannot deal now');
      if (e.cards.length !== 4) return reject(s, 'DEAL needs 4 cards');
      const [p1, up, p2, hole] = e.cards;
      const m = start(initialRound(s.bankroll - e.bet));
      m.hands = [newHand([p1, p2], e.bet)];
      m.dealer = [up, hole];
      m.events.push(
        { type: 'cardDealt', to: 'player', handIndex: 0, card: p1, faceUp: true },
        { type: 'cardDealt', to: 'dealer', handIndex: 0, card: up, faceUp: true },
        { type: 'cardDealt', to: 'player', handIndex: 0, card: p2, faceUp: true },
        { type: 'cardDealt', to: 'dealer', handIndex: 0, card: hole, faceUp: false },
      );
      if (up.rank === 'A' && r.insurance) {
        m.phase = 'insurance';
        return m;
      }
      afterDeal(m, r);
      return m;
    }
    case 'INSURANCE': {
      if (s.phase !== 'insurance') return reject(s, 'No insurance offered');
      const m = start(s);
      if (e.take) {
        const amount = Math.floor((s.hands[0]?.bet ?? 0) / 2);
        if (amount <= 0 || s.bankroll < amount) return reject(s, 'Not enough chips for insurance');
        m.insuranceBet = amount;
        m.bankroll = s.bankroll - amount;
      }
      afterDeal(m, r);
      return m;
    }
    case 'HIT': {
      if (!allowedActions(s, r).includes('hit')) return reject(s, 'Hit not allowed');
      const m = start(s);
      const i = s.activeHand;
      const h = s.hands[i] as Hand;
      const cards = [...h.cards, e.card];
      m.events.push({ type: 'cardDealt', to: 'player', handIndex: i, card: e.card, faceUp: true });
      const bust = isBust(cards);
      if (bust) m.events.push({ type: 'handBusted', handIndex: i });
      m.hands = replaceHand(m.hands, i, { ...h, cards, done: bust });
      advance(m, r);
      return m;
    }
    case 'STAND': {
      if (!allowedActions(s, r).includes('stand')) return reject(s, 'Stand not allowed');
      const m = start(s);
      const h = s.hands[s.activeHand] as Hand;
      m.hands = replaceHand(m.hands, s.activeHand, { ...h, done: true });
      advance(m, r);
      return m;
    }
    case 'DOUBLE': {
      if (!allowedActions(s, r).includes('double')) return reject(s, 'Double not allowed');
      const m = start(s);
      const i = s.activeHand;
      const h = s.hands[i] as Hand;
      const cards = [...h.cards, e.card];
      m.bankroll = s.bankroll - h.bet;
      m.events.push(
        { type: 'handDoubled', handIndex: i },
        { type: 'cardDealt', to: 'player', handIndex: i, card: e.card, faceUp: true },
      );
      if (isBust(cards)) m.events.push({ type: 'handBusted', handIndex: i });
      m.hands = replaceHand(m.hands, i, { ...h, cards, bet: h.bet * 2, doubled: true, done: true });
      advance(m, r);
      return m;
    }
    case 'SPLIT': {
      if (!allowedActions(s, r).includes('split')) return reject(s, 'Split not allowed');
      const m = start(s);
      const i = s.activeHand;
      const h = s.hands[i] as Hand;
      const aces = pairRank(h) === 'A';
      const [c0, c1] = h.cards as readonly [Card, Card];
      const lock = aces && !r.hitSplitAces;
      const a: Hand = { ...newHand([c0, e.cards[0]], h.bet, true, aces), done: lock };
      const b: Hand = { ...newHand([c1, e.cards[1]], h.bet, true, aces), done: lock };
      const hands = m.hands.slice();
      hands.splice(i, 1, a, b);
      m.hands = hands;
      m.bankroll = s.bankroll - h.bet;
      m.events.push(
        { type: 'handSplit', handIndex: i },
        { type: 'cardDealt', to: 'player', handIndex: i, card: e.cards[0], faceUp: true },
        { type: 'cardDealt', to: 'player', handIndex: i + 1, card: e.cards[1], faceUp: true },
      );
      advance(m, r);
      return m;
    }
    case 'DEALER_HIT': {
      if (s.phase !== 'dealerTurn') return reject(s, 'Dealer is not drawing');
      const m = start(s);
      m.dealer = [...s.dealer, e.card];
      m.events.push({ type: 'cardDealt', to: 'dealer', handIndex: 0, card: e.card, faceUp: true });
      if (isBust(m.dealer)) m.events.push({ type: 'dealerBusted' });
      if (!dealerShouldHit(m.dealer, r)) settle(m, r);
      return m;
    }
    case 'NEW_ROUND': {
      if (s.phase !== 'roundOver') return reject(s, 'Round is not over');
      return initialRound(s.bankroll);
    }
    case 'RESET_BANKROLL': {
      if (s.phase !== 'betting' && s.phase !== 'roundOver') return reject(s, 'Finish the round first');
      return initialRound(e.amount);
    }
  }
}
