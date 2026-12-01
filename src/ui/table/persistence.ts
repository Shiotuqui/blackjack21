// Bankroll persistence (QA Q-1). The reducer deducts stakes when they are placed (DEAL, DOUBLE, SPLIT,
// INSURANCE), so persisting `round.bankroll` on every change means a reload mid-round forfeits the
// in-progress round instead of refunding the bet. No React here so it stays unit-testable.
import { type RoundState, initialRound } from '../../engine/round';
import { DEFAULT_RULES } from '../../engine/rules';
import { KEYS, load, save } from '../../lib/storage';

const isBankroll = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;

export function persistBankroll(bankroll: number): void {
  save(KEYS.bankroll, bankroll);
}

export function restoreRound(startingBankroll = DEFAULT_RULES.startingBankroll): RoundState {
  return initialRound(load(KEYS.bankroll, startingBankroll, isBankroll));
}
