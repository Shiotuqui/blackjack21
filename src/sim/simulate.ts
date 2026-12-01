import { allowedActions } from '../engine/actions';
import type { Card } from '../engine/cards';
import { handValue, isBlackjack } from '../engine/hand';
import { type GameEvent, type RoundState, initialRound, reduce } from '../engine/round';
import type { HouseRules } from '../engine/rules';
import { LocalShoe } from '../shoe/localShoe';
import { INITIAL_COUNT, applyEvents, snapshot } from '../strategy/count';
import { STRATEGIES } from '../strategy/index';
import type { CountState, DecisionContext, StrategyId } from '../strategy/types';

export interface SimConfig {
  strategyId: StrategyId;
  rounds: number;
  seed: number;
  baseBet: number;
  startBankroll: number;
  rules: HouseRules;
}
export interface SimResult {
  strategyId: StrategyId;
  rounds: number;
  handsPlayed: number;
  totalInitialBet: number;
  totalWagered: number;
  net: number;
  evPerRound: number;
  edgePct: number;
  stdErrPerRound: number;
  curve: readonly number[];
  ruinRound: number | null;
  ms: number;
  wins: number;
  pushes: number;
  losses: number;
  /** Player naturals dealt (incl. BJ vs dealer BJ pushes) — compare to Sal's 4.75% frequency. */
  blackjacks: number;
}
export type SimRequest = { type: 'run'; configs: SimConfig[] };
export type SimMessage =
  | { type: 'progress'; done: number; total: number }
  | { type: 'result'; results: SimResult[] }
  | { type: 'error'; message: string };

const MAX_POINTS = 500;

/** Plays `rounds` rounds of one strategy with a seeded LocalShoe. Same seed ⇒ identical result. */
export function runSimulation(c: SimConfig, onProgress?: (done: number) => void): SimResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const r = c.rules;
  const strat = STRATEGIES[c.strategyId];
  const shoe = new LocalShoe({ decks: r.decks, seed: c.seed });
  let count: CountState = INITIAL_COUNT;
  let net = 0, sumSq = 0, handsPlayed = 0, totalInitialBet = 0, totalWagered = 0;
  let wins = 0, pushes = 0, losses = 0, blackjacks = 0;
  let ruinRound: number | null = null;
  const every = Math.max(1, Math.ceil(c.rounds / MAX_POINTS));
  const curve: number[] = [c.startBankroll];
  const progressEvery = Math.max(1, Math.floor(c.rounds / 100));
  const draw = (n: number): Card[] => shoe.drawSync(n);

  for (let round = 1; round <= c.rounds; round++) {
    if (shoe.needsShuffle(r.penetration) || shoe.remaining < 30) {
      shoe.shuffleSync();
      count = INITIAL_COUNT;
    }
    const units = strat.betUnits({ bankroll: Infinity, rules: r, count: snapshot(count, shoe.remaining) });
    const bet = Math.min(r.maxBet, Math.max(r.minBet, units * c.baseBet));
    let s: RoundState = initialRound(Infinity);
    const step = (e: GameEvent) => {
      s = reduce(s, e, r);
      count = applyEvents(count, s.events);
    };
    step({ type: 'DEAL', bet, cards: draw(4) as unknown as readonly [Card, Card, Card, Card] });
    let guard = 0;
    while (s.phase !== 'roundOver' && guard++ < 200) {
      const up = s.dealer[0] as Card;
      if (s.phase === 'insurance') {
        const hand = s.hands[0]!;
        const ctx: DecisionContext = {
          hand, value: handValue(hand.cards), dealerUp: up, allowed: [], rules: r,
          count: snapshot(count, shoe.remaining),
        };
        step({ type: 'INSURANCE', take: strat.takeInsurance(ctx) });
      } else if (s.phase === 'playerTurn') {
        const hand = s.hands[s.activeHand]!;
        const allowed = allowedActions(s, r);
        const action = strat.decide({
          hand, value: handValue(hand.cards), dealerUp: up, allowed, rules: r,
          count: snapshot(count, shoe.remaining),
        });
        if (action === 'hit') step({ type: 'HIT', card: draw(1)[0]! });
        else if (action === 'double') step({ type: 'DOUBLE', card: draw(1)[0]! });
        else if (action === 'split') step({ type: 'SPLIT', cards: draw(2) as unknown as readonly [Card, Card] });
        else step({ type: 'STAND' });
      } else if (s.phase === 'dealerTurn') {
        step({ type: 'DEALER_HIT', card: draw(1)[0]! });
      }
    }
    const results = s.results ?? [];
    handsPlayed += results.length;
    totalInitialBet += bet;
    totalWagered += s.hands.reduce((a, h) => a + h.bet, 0) + s.insuranceBet;
    if (s.hands.length === 1 && isBlackjack(s.hands[0]!)) blackjacks++;
    for (const x of results) {
      if (x.outcome === 'blackjack' || x.outcome === 'win') wins++;
      else if (x.outcome === 'push') pushes++;
      else losses++;
    }
    net += s.roundNet;
    const u = s.roundNet / c.baseBet;
    sumSq += u * u;
    const bankroll = c.startBankroll + net;
    if (ruinRound === null && bankroll < r.minBet) ruinRound = round;
    if (round % every === 0 || round === c.rounds) curve.push(bankroll);
    if (onProgress && round % progressEvery === 0) onProgress(round);
  }

  const n = c.rounds;
  const mean = net / c.baseBet / n;
  const variance = Math.max(0, sumSq / n - mean * mean);
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    strategyId: c.strategyId,
    rounds: n,
    handsPlayed,
    totalInitialBet,
    totalWagered,
    net,
    evPerRound: mean,
    edgePct: totalInitialBet > 0 ? (100 * net) / totalInitialBet : 0,
    stdErrPerRound: Math.sqrt(variance / n),
    curve,
    ruinRound,
    ms: Math.round(t1 - t0),
    wins, pushes, losses, blackjacks,
  };
}
