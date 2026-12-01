import houseRulesJson from '../data/house-rules.json';

export interface HouseRules {
  decks: number;
  penetration: number;
  dealerHitsSoft17: boolean;
  dealerPeeks: boolean;
  blackjackPayout: number;
  doubleOnAnyTwo: boolean;
  doubleAfterSplit: boolean;
  maxSplitHands: number;
  resplitAces: boolean;
  hitSplitAces: boolean;
  surrender: false;
  insurance: boolean;
  minBet: number;
  maxBet: number;
  startingBankroll: number;
}

function num(o: Record<string, unknown>, k: string): number {
  const v = o[k];
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`house-rules: "${k}" must be a number`);
  return v;
}
function bool(o: Record<string, unknown>, k: string): boolean {
  const v = o[k];
  if (typeof v !== 'boolean') throw new Error(`house-rules: "${k}" must be a boolean`);
  return v;
}

/** Maps Sal's keys (blackjackPays, doubleOn, surrender:"none") to HouseRules. Throws if invalid. */
export function parseHouseRules(json: unknown): HouseRules {
  if (typeof json !== 'object' || json === null) throw new Error('house-rules: not an object');
  const o = json as Record<string, unknown>;
  const surrender = o.surrender;
  if (surrender !== 'none' && surrender !== false && surrender !== undefined)
    throw new Error('house-rules: surrender is not supported');
  const doubleOn = o.doubleOn ?? 'any2';
  if (doubleOn !== 'any2') throw new Error(`house-rules: doubleOn "${String(doubleOn)}" not supported`);
  const rules: HouseRules = {
    decks: num(o, 'decks'),
    penetration: num(o, 'penetration'),
    dealerHitsSoft17: bool(o, 'dealerHitsSoft17'),
    dealerPeeks: bool(o, 'dealerPeeks'),
    blackjackPayout: typeof o.blackjackPays === 'number' ? o.blackjackPays : num(o, 'blackjackPayout'),
    doubleOnAnyTwo: true,
    doubleAfterSplit: bool(o, 'doubleAfterSplit'),
    maxSplitHands: num(o, 'maxSplitHands'),
    resplitAces: bool(o, 'resplitAces'),
    hitSplitAces: bool(o, 'hitSplitAces'),
    surrender: false,
    insurance: bool(o, 'insurance'),
    minBet: num(o, 'minBet'),
    maxBet: num(o, 'maxBet'),
    startingBankroll: num(o, 'startingBankroll'),
  };
  if (rules.decks < 1 || rules.decks > 20) throw new Error('house-rules: decks must be 1–20');
  if (rules.penetration <= 0 || rules.penetration >= 1) throw new Error('house-rules: penetration must be in (0,1)');
  if (rules.minBet > rules.maxBet) throw new Error('house-rules: minBet > maxBet');
  return rules;
}

export const DEFAULT_RULES: HouseRules = parseHouseRules(houseRulesJson);
