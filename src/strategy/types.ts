import type { Action } from '../engine/actions';
import type { Card } from '../engine/cards';
import type { Hand, HandValue } from '../engine/hand';
import type { HouseRules } from '../engine/rules';

export type StrategyCode = 'H' | 'S' | 'D' | 'Ds' | 'P';
export type StrategyId = 'basic' | 'hiLo' | 'neverBust';

export interface CountState { readonly running: number; readonly seen: number }
export interface CountSnapshot { readonly running: number; readonly trueCount: number; readonly decksRemaining: number }

export interface DecisionContext {
  readonly hand: Hand;
  readonly value: HandValue;
  readonly dealerUp: Card;
  readonly allowed: readonly Action[];
  readonly rules: HouseRules;
  readonly count: CountSnapshot;
}
export interface BetContext { readonly bankroll: number; readonly rules: HouseRules; readonly count: CountSnapshot }

export interface Strategy {
  readonly id: StrategyId;
  readonly name: string;
  decide(ctx: DecisionContext): Action;
  betUnits(ctx: BetContext): number;
  takeInsurance(ctx: DecisionContext): boolean;
}

export type TableName = 'hard' | 'soft' | 'pairs';
export interface Recommendation {
  readonly action: Action;
  readonly code: StrategyCode;
  readonly table: TableName;
  readonly rowKey: string;
  readonly dealerKey: string;
}
