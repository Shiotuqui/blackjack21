import { basicStrategy } from './basic';
import { hiLoStrategy } from './hiLo';
import { neverBustStrategy } from './neverBust';
import type { Strategy, StrategyId } from './types';

export const STRATEGIES: Record<StrategyId, Strategy> = {
  basic: basicStrategy,
  hiLo: hiLoStrategy,
  neverBust: neverBustStrategy,
};
export * from './types';
export * from './basic';
export * from './count';
export * from './hints';
export * from './deviations';
export { hiLoUnits } from './hiLo';
