import type { Strategy } from './types';

/** Naive: stand on hard ≥ 12 and soft ≥ 18, else hit; never double/split; flat; no insurance. */
export const neverBustStrategy: Strategy = {
  id: 'neverBust',
  name: 'Never bust',
  decide: ({ value, allowed }) => {
    const stand = value.soft ? value.total >= 18 : value.total >= 12;
    return stand || !allowed.includes('hit') ? 'stand' : 'hit';
  },
  betUnits: () => 1,
  takeInsurance: () => false,
};
