import data from '../data/deviations.json';
import type { Recommendation } from './types';

// Index plays are "not now" (scope). This only surfaces an informational note in the hint panel
// ("Counters deviate here at TC ≥ +4"), never changes the recommended move.
interface Deviation { hand: string; dealer: string; index: number; action: string; direction: string; basic: string }
const DEVIATIONS: readonly Deviation[] = data.deviations;
const NAMES: Record<string, string> = { H: 'hit', S: 'stand', D: 'double', P: 'split', INS: 'take insurance' };

export function deviationNote(rec: Recommendation): string | null {
  const key = rec.table === 'pairs' ? `pair${rec.rowKey}` : rec.table === 'hard' ? `hard${rec.rowKey}` : null;
  if (!key) return null;
  const d = DEVIATIONS.find((x) => x.hand === key && x.dealer === rec.dealerKey);
  if (!d) return null;
  const sign = d.index > 0 ? `+${d.index}` : String(d.index);
  return `Card counters ${NAMES[d.action] ?? d.action} here at true count ${d.direction} ${sign} (Hi-Lo index play).`;
}
