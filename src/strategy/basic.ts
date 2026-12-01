import type { Action } from '../engine/actions';
import type { Card } from '../engine/cards';
import { type Hand, handValue, pairRank } from '../engine/hand';
import table from '../data/basic-strategy.json';
import type { DecisionContext, Recommendation, Strategy, StrategyCode, TableName } from './types';

// basic-strategy.json rows are arrays of 10 codes aligned with table.dealer ["2".."10","A"].
type Rows = Record<string, readonly string[]>;
const DEALER_KEYS: readonly string[] = table.dealer;
const TABLES: Record<TableName, Rows> = { hard: table.hard, soft: table.soft, pairs: table.pairs };
const CODES: readonly StrategyCode[] = ['H', 'S', 'D', 'Ds', 'P'];

export function dealerKeyOf(up: Card): string {
  if (up.rank === 'A') return 'A';
  if (up.rank === 'J' || up.rank === 'Q' || up.rank === 'K') return '10';
  return up.rank;
}

function cell(t: TableName, rowKey: string, dealerKey: string): StrategyCode {
  const row = TABLES[t][rowKey];
  const col = DEALER_KEYS.indexOf(dealerKey);
  const code = row?.[col];
  if (!code || !CODES.includes(code as StrategyCode)) throw new Error(`No strategy cell ${t}[${rowKey}][${dealerKey}]`);
  return code as StrategyCode;
}

function totalsLookup(hand: Hand, dealerKey: string) {
  const v = handValue(hand.cards);
  // Soft 12 (A,A that can't be split) isn't in the soft table: always hit.
  if (v.soft && v.total === 12) return { code: 'H' as const, table: 'soft' as const, rowKey: '12', dealerKey };
  if (v.soft && v.total >= 13) {
    const rowKey = String(v.total);
    return { code: cell('soft', rowKey, dealerKey), table: 'soft' as const, rowKey, dealerKey };
  }
  const rowKey = String(Math.min(21, Math.max(5, v.total)));
  return { code: cell('hard', rowKey, dealerKey), table: 'hard' as const, rowKey, dealerKey };
}

/** Pairs table first if the hand is a pair; else soft; else hard (totals < 5 use row "5"). */
export function lookupCode(hand: Hand, dealerUp: Card): { code: StrategyCode; table: TableName; rowKey: string; dealerKey: string } {
  const dealerKey = dealerKeyOf(dealerUp);
  const pair = pairRank(hand);
  if (pair) return { code: cell('pairs', pair, dealerKey), table: 'pairs', rowKey: pair, dealerKey };
  return totalsLookup(hand, dealerKey);
}

/** D → double|hit, Ds → double|stand, P → split (fallback handled in recommend). */
export function resolveCode(code: StrategyCode, allowed: readonly Action[]): Action {
  const can = (a: Action) => allowed.includes(a);
  switch (code) {
    case 'H': return can('hit') ? 'hit' : 'stand';
    case 'S': return 'stand';
    case 'D': return can('double') ? 'double' : can('hit') ? 'hit' : 'stand';
    case 'Ds': return can('double') ? 'double' : 'stand';
    case 'P': return can('split') ? 'split' : 'stand';
  }
}

export function recommend(ctx: DecisionContext): Recommendation {
  let found = lookupCode(ctx.hand, ctx.dealerUp);
  // P when split is not possible (4th hand, no resplit aces) → play the hard/soft row instead.
  if (found.code === 'P' && !ctx.allowed.includes('split')) found = totalsLookup(ctx.hand, found.dealerKey);
  return { ...found, action: resolveCode(found.code, ctx.allowed) };
}

export const basicStrategy: Strategy = {
  id: 'basic',
  name: 'Basic strategy, flat bet',
  decide: (ctx) => recommend(ctx).action,
  betUnits: () => 1,
  takeInsurance: () => false,
};
