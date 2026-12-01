# Interfaces — first draft
Owner: Atlas · 2026-12-01. Kai implements these signatures as written; changes go through Atlas.
All state is immutable (`readonly`); reducers return new objects. Money is integer chips.

## engine/cards.ts · hand.ts · rules.ts
```ts
export type Rank = 'A'|'2'|'3'|'4'|'5'|'6'|'7'|'8'|'9'|'10'|'J'|'Q'|'K';
export type Suit = 'S'|'H'|'D'|'C';
export interface Card { readonly code: string; readonly rank: Rank; readonly suit: Suit; readonly image?: string }
export function cardFromCode(code: string, image?: string): Card; // '0H' → rank '10'; throws on jokers/invalid
export function rankValue(rank: Rank): number;                    // A → 11, J/Q/K → 10
export function shoeCodes(decks: number): string[];               // 52 × decks API-style codes

export interface Hand {
  readonly cards: readonly Card[]; readonly bet: number;          // bet includes the double
  readonly doubled: boolean; readonly fromSplit: boolean;
  readonly splitAces: boolean; readonly done: boolean;
}
export interface HandValue { readonly total: number; readonly soft: boolean } // soft: an ace counts 11
export function handValue(cards: readonly Card[]): HandValue;
export function isBlackjack(hand: Hand): boolean;                 // 2 cards, 21, !fromSplit
export function isBust(cards: readonly Card[]): boolean;
export type PairKey = '2'|'3'|'4'|'5'|'6'|'7'|'8'|'9'|'10'|'A';
export function pairRank(hand: Hand): PairKey | null;             // 2 cards of equal value; J/Q/K → '10'

export interface HouseRules {                                      // shape of data/house-rules.json
  decks: number; penetration: number;                              // 6, 0.75
  dealerHitsSoft17: boolean; dealerPeeks: boolean;                 // false, true
  blackjackPayout: number;                                         // 1.5
  doubleOnAnyTwo: boolean; doubleAfterSplit: boolean;              // true, true
  maxSplitHands: number; resplitAces: boolean; hitSplitAces: boolean; // 4, false, false
  surrender: false; insurance: boolean;                            // false, true
  minBet: number; maxBet: number; startingBankroll: number;        // 10, 500, 1000
}
export function parseHouseRules(json: unknown): HouseRules;       // maps Sal's keys, throws if invalid
export const DEFAULT_RULES: HouseRules;
```

## engine/actions.ts · dealer.ts · settle.ts
```ts
export type Action = 'hit'|'stand'|'double'|'split';
export function allowedActions(s: RoundState, r: HouseRules): readonly Action[]; // [] unless playerTurn
// double: 2 cards, !splitAces, bankroll ≥ hand.bet, (fromSplit ⇒ r.doubleAfterSplit)
// split : pairRank ≠ null, hands.length < r.maxSplitHands, bankroll ≥ hand.bet, !(splitAces && !r.resplitAces)
export function canDeal(s: RoundState, bet: number, r: HouseRules): boolean;   // betting, min ≤ bet ≤ max, bet ≤ bankroll
export function dealerShouldHit(dealer: readonly Card[], r: HouseRules): boolean; // < 17, or soft 17 && H17
export type Outcome = 'blackjack'|'win'|'push'|'lose'|'bust';
export interface HandResult { readonly handIndex: number; readonly outcome: Outcome; readonly net: number } // payout − stake
export function settleHand(h: Hand, dealer: readonly Card[], r: HouseRules): HandResult; // 3:2 floor to int
export function settleInsurance(insuranceBet: number, dealerBlackjack: boolean): number; // +2× or −bet
```

## engine/round.ts — pure reducer
```ts
export type Phase = 'betting'|'insurance'|'playerTurn'|'dealerTurn'|'roundOver';
export interface RoundState {
  readonly phase: Phase;
  readonly hands: readonly Hand[];          // [] in betting
  readonly activeHand: number;              // index into hands
  readonly dealer: readonly Card[];         // [up, hole, ...hits]
  readonly holeRevealed: boolean;
  readonly insuranceBet: number;            // 0 = not offered/declined; max floor(bet/2)
  readonly bankroll: number;                // stakes debited when placed, payouts credited at settle
  readonly results: readonly HandResult[] | null; // set in roundOver
  readonly insuranceNet: number; readonly roundNet: number; // roundNet = Σ net + insuranceNet
  readonly events: readonly UiEvent[];      // emitted by the LAST transition only
}
export type GameEvent =
  | { type: 'DEAL'; bet: number; cards: readonly [Card, Card, Card, Card] } // player, dealerUp, player, hole
  | { type: 'INSURANCE'; take: boolean }
  | { type: 'HIT'; card: Card }
  | { type: 'STAND' }
  | { type: 'DOUBLE'; card: Card }
  | { type: 'SPLIT'; cards: readonly [Card, Card] }                      // second card for hand i, then i+1
  | { type: 'DEALER_HIT'; card: Card }
  | { type: 'NEW_ROUND' }                                                // roundOver → betting
  | { type: 'RESET_BANKROLL'; amount: number };                         // betting|roundOver only
export type UiEvent =
  | { type: 'cardDealt'; to: 'player'|'dealer'; handIndex: number; card: Card; faceUp: boolean }
  | { type: 'holeRevealed'; card: Card }
  | { type: 'handSplit'; handIndex: number } | { type: 'handDoubled'; handIndex: number }
  | { type: 'handBusted'; handIndex: number } | { type: 'blackjack'; who: 'player'|'dealer' }
  | { type: 'dealerBusted' } | { type: 'roundSettled'; results: readonly HandResult[]; roundNet: number }
  | { type: 'rejected'; reason: string };                                // invalid event: state unchanged otherwise
export function initialRound(bankroll: number): RoundState;             // phase 'betting'
export function reduce(s: RoundState, e: GameEvent, r: HouseRules): RoundState;
```
Transition rules (all inside `reduce`):
- `DEAL` → debit bet. Up = A and `r.insurance` → `insurance`. Else peek (up 10-value or A): dealer BJ →
  reveal, settle → `roundOver`. Player BJ (dealer none) → settle 3:2 → `roundOver`. Otherwise `playerTurn`.
- `INSURANCE` → debit `floor(bet/2)` if taken, then the same peek logic as above.
- A hand becomes `done` on stand, double (exactly one card), bust, or total 21. Split aces get one card each
  and are both `done`. When the active hand is done, advance to the next not-done hand; none left → enter dealer turn.
- Entering dealer turn: `holeRevealed = true`. If every hand busted, or `!dealerShouldHit` → settle → `roundOver`.
  Invariant: **`phase === 'dealerTurn'` ⇔ the dealer must draw**. `DEALER_HIT` re-checks and settles when done.
- Any event invalid for the phase/`allowedActions` → same state with `events: [{type:'rejected'}]`. Never throws.

## shoe/types.ts
```ts
export interface Shoe {
  readonly kind: 'api' | 'local';
  readonly decks: number; readonly total: number;   // total = 52 × decks
  readonly remaining: number;                       // ApiShoe: from last response
  init(): Promise<void>;                            // ApiShoe creates the deck; LocalShoe resolves
  draw(n: number): Promise<Card[]>;                 // rejects with ShoeError
  shuffle(): Promise<void>;                         // full reset
  needsShuffle(penetration: number): boolean;       // remaining < total × (1 − penetration)
}
export interface SyncShoe extends Shoe { drawSync(n: number): Card[]; shuffleSync(): void }
export class ShoeError extends Error { constructor(readonly kind: 'network'|'api'|'notFound'|'exhausted', msg: string) }
// localShoe.ts
export class LocalShoe implements SyncShoe { constructor(o: { decks: number; seed?: number; stack?: readonly string[] }) }
//   stack: exact draw order (codes) for tests; throws 'exhausted' when empty
// apiShoe.ts
export class ApiShoe implements Shoe {
  constructor(o: { decks: number; baseUrl?: string; fetchFn?: typeof fetch; retries?: number }) // retries default 2
}
// rng.ts
export function mulberry32(seed: number): () => number;
export function shuffleInPlace<T>(a: T[], rng: () => number): void;
```

## strategy/ — plug-ins and count
```ts
export type StrategyCode = 'H'|'S'|'D'|'Ds'|'P';
export type StrategyId = 'basic'|'hiLo'|'neverBust';
export interface CountState { readonly running: number; readonly seen: number }
export interface CountSnapshot { readonly running: number; readonly trueCount: number; readonly decksRemaining: number }
export interface DecisionContext {
  readonly hand: Hand; readonly value: HandValue; readonly dealerUp: Card;
  readonly allowed: readonly Action[]; readonly rules: HouseRules; readonly count: CountSnapshot;
}
export interface BetContext { readonly bankroll: number; readonly rules: HouseRules; readonly count: CountSnapshot }
export interface Strategy {
  readonly id: StrategyId; readonly name: string;
  decide(ctx: DecisionContext): Action;          // must return a member of ctx.allowed
  betUnits(ctx: BetContext): number;             // × baseBet, clamped to [minBet, maxBet] by caller
  takeInsurance(ctx: DecisionContext): boolean;
}
export interface Recommendation { readonly action: Action; readonly code: StrategyCode;
  readonly table: 'hard'|'soft'|'pairs'; readonly rowKey: string; readonly dealerKey: string }
// basic.ts
export function lookupCode(hand: Hand, dealerUp: Card): { code: StrategyCode; table: 'hard'|'soft'|'pairs'; rowKey: string; dealerKey: string };
export function resolveCode(code: StrategyCode, allowed: readonly Action[]): Action; // D→double|hit, Ds→double|stand, P→split|(fallback to hard/soft)
export function recommend(ctx: DecisionContext): Recommendation;  // used by HintPanel and basicStrategy
// count.ts
export function hiLoTag(rank: Rank): -1 | 0 | 1;
export function applyEvents(c: CountState, events: readonly UiEvent[]): CountState; // counts faceUp cardDealt + holeRevealed
export function snapshot(c: CountState, remaining: number): CountSnapshot;          // TC = running ÷ (remaining/52)
// hints.ts
export function whyHint(rec: Recommendation): string;
```
Table lookup: `basic-strategy.json` = `{ hard: {"5".."21": Row}, soft: {"13".."21": Row}, pairs: {"2".."10","A": Row} }`,
`Row = Record<"2".."10"|"A", StrategyCode>`. Pairs table first if `pairRank` ≠ null; hard totals < 5 use row "5".
Hi-Lo: `betUnits` = TC ≤ 1 → 1, 2 → 2, 3 → 4, 4 → 6, ≥ 5 → 8 (TC floored); insurance iff TC ≥ 3.
Never-bust: stand on hard ≥ 12 and soft ≥ 18, else hit; never double/split; flat 1 unit; no insurance.

## sim/ — input/output
```ts
export interface SimConfig { strategyId: StrategyId; rounds: number; seed: number; baseBet: number; startBankroll: number; rules: HouseRules }
export interface SimResult {
  strategyId: StrategyId; rounds: number; handsPlayed: number;   // hands incl. splits
  totalInitialBet: number; totalWagered: number; net: number;
  evPerRound: number;               // net ÷ rounds ÷ baseBet  (units of base bet)
  edgePct: number;                  // 100 × net ÷ totalInitialBet (negative = house edge)
  stdErrPerRound: number;           // in base-bet units
  curve: readonly number[];         // startBankroll + cumulative net, ≤ 500 evenly sampled points
  ruinRound: number | null;         // first round where curve < minBet (informational, play continues)
  ms: number;
}
export function runSimulation(c: SimConfig, onProgress?: (done: number) => void): SimResult;
export type SimRequest = { type: 'run'; configs: SimConfig[] };
export type SimMessage = { type: 'progress'; done: number; total: number } | { type: 'result'; results: SimResult[] } | { type: 'error'; message: string };
```
`runSimulation` uses `new LocalShoe({decks, seed})` and `initialRound(Infinity)` each round (bankroll never blocks;
the curve tracks the real bankroll). Loop: shuffle if needed (reset count) → `DEAL` with `drawSync(4)` → apply
events to count → while not `roundOver`: insurance → `INSURANCE`, playerTurn → `decide` → event with drawn cards,
dealerTurn → `DEALER_HIT`. Same seed ⇒ identical result.
