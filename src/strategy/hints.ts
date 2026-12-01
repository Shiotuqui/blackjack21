import hints from '../data/why-hints.json';
import type { Recommendation } from './types';

type HintKey = keyof typeof hints;
const WEAK = ['2', '3', '4', '5', '6'];

/** Picks the key of Sal's why-hints for a recommendation. */
export function whyKey(rec: Recommendation): HintKey {
  const { table, rowKey: row, dealerKey: d, action } = rec;
  if (table === 'pairs') {
    if (row === 'A' && action === 'split') return 'split_aces';
    if (row === '8' && action === 'split') return 'split_8s';
    if (row === '10') return 'never_split_10s';
    if (row === '5') return action === 'double' ? 'never_split_5s' : 'hard_hit_vs_strong';
    if (action === 'split') return 'split_vs_weak';
  }
  if (table === 'soft' || (table === 'pairs' && row === 'A')) {
    const total = table === 'soft' ? Number(row) : 12;
    if (total === 18) return 'soft18';
    if (action === 'double') return 'soft_double';
    if (total >= 19) return 'stand_17plus';
    return 'hit_low';
  }
  const total = table === 'pairs' ? Number(row) * 2 : Number(row);
  if (action === 'double') {
    if (total === 9) return 'double_9';
    if (total === 10) return 'double_10';
    if (total === 11) return 'double_11';
  }
  if (total >= 17) return 'stand_17plus';
  if (total <= 8) return 'hit_low';
  if (total === 12 && (d === '2' || d === '3') && action === 'hit') return 'hard12_vs_2_3';
  if (total >= 12 && action === 'stand' && WEAK.includes(d)) return 'hard_stand_vs_weak';
  if (total >= 12 && action === 'hit') return 'hard_hit_vs_strong';
  if (total === 10 || total === 11 || total === 9) return action === 'hit' ? 'hard_hit_vs_strong' : 'default';
  return 'default';
}

export function whyHint(rec: Recommendation): string {
  return hints[whyKey(rec)];
}

export const INSURANCE_HINT: string = hints.no_insurance;
