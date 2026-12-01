import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Lightbulb, TriangleAlert } from 'lucide-react';
import { INSURANCE_HINT, deviationNote, whyHint } from '../../strategy/index';
import type { Recommendation } from '../../strategy/types';
import { DUR, EASE_OUT } from '../../styles/motion';
import type { Accuracy, Feedback, HintMode } from './useTable';

const LABEL = { hit: 'Hit', stand: 'Stand', double: 'Double', split: 'Split' } as const;
const MODES: { id: HintMode; label: string }[] = [
  { id: 'always', label: 'Always' },
  { id: 'demand', label: 'On demand' },
  { id: 'off', label: 'Off' },
];

function recText(rec: Recommendation) {
  return { move: LABEL[rec.action], why: whyHint(rec), note: deviationNote(rec) };
}

/** MI-08 hint appear / correct / deviate. */
export function HintPanel({ mode, setMode, revealed, onReveal, rec, insurance, feedback, accuracy, className = '' }: {
  mode: HintMode; setMode: (m: HintMode) => void; revealed: boolean; onReveal: () => void;
  rec: Recommendation | null; insurance: boolean; feedback: Feedback; accuracy: Accuracy; className?: string;
}) {
  const [more, setMore] = useState(false);
  const showHint = mode === 'always' || (mode === 'demand' && revealed);
  const current = insurance ? { move: 'No insurance', why: INSURANCE_HINT, note: null } : rec ? recText(rec) : null;
  const dev = feedback?.kind === 'deviation'
    ? feedback.rec === 'noInsurance' ? { move: 'No insurance', why: INSURANCE_HINT } : recText(feedback.rec)
    : null;
  const pct = accuracy.total ? Math.round((100 * accuracy.correct) / accuracy.total) : null;

  return (
    <section aria-label="Strategy hint" className={`glass-thick flex flex-col gap-2 !rounded-[20px] p-3 lg:p-4 ${className}`}>
      <div className="flex items-center gap-2">
        <Lightbulb className="size-5 text-accent" aria-hidden />
        <h2 className="flex-1 text-sm font-semibold">Hint</h2>
        <div role="radiogroup" aria-label="Hint mode" className="flex rounded-full bg-black/25 p-0.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`h-8 rounded-full px-2.5 text-xs font-medium ${mode === m.id ? 'bg-white/20 text-white' : 'text-white/72 hover:text-white'}`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {current && showHint ? (
          <motion.div key={current.move + current.why} data-mi="MI-08"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: DUR.fast, ease: EASE_OUT }}>
            <p className="text-md font-semibold">{current.move}</p>
            <p className={`text-sm text-white/72 ${more ? '' : 'line-clamp-2'}`}>{current.why}</p>
            {current.note && (
              <button type="button" onClick={() => setMore((v) => !v)} className="mt-1 text-xs text-white/72 underline underline-offset-2">
                {more ? 'less' : 'why? / counter note'}
              </button>
            )}
            {more && current.note && <p className="mt-1 text-xs text-white/72">{current.note}</p>}
          </motion.div>
        ) : current && mode === 'demand' ? (
          <button type="button" onClick={onReveal} className="h-11 rounded-[12px] border border-white/20 bg-white/12 text-sm hover:bg-white/20">
            Show hint (?)
          </button>
        ) : (
          <p className="text-sm text-white/72">{mode === 'off' ? 'Hints are off. Accuracy is still tracked.' : 'Hints appear on your turn.'}</p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {feedback && (
          <motion.div key={feedback.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: DUR.fast }}
            role="status"
            className={`flex items-start gap-2 rounded-[12px] p-2 text-sm ${dev ? 'border border-accent/50 bg-badge-blackjack' : 'bg-badge-win'}`}>
            {dev ? <TriangleAlert className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden /> : <Check className="mt-0.5 size-4 shrink-0 text-win" aria-hidden />}
            <span>{dev ? <>Basic strategy says: <strong>{dev.move}</strong> — {dev.why}</> : 'Matches basic strategy.'}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-xs text-white/72 tabular">
        Accuracy {pct === null ? '—' : `${pct}%`} ({accuracy.total}){accuracy.streak >= 5 ? ` · ${accuracy.streak} in a row` : ''}
      </p>
    </section>
  );
}
