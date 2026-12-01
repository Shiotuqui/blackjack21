// Sheet behaviour modelled on shadcn Sheet / vaul Drawer (21st.dev): bottom sheet on phone, dialog on desktop.
import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { DUR, EASE_STANDARD } from '../../styles/motion';
import { DISCLAIMER } from './Disclaimer';

export function AboutSheet({ open, onClose, reducedMotion, setReducedMotion }: {
  open: boolean; onClose: () => void; reducedMotion: boolean; setReducedMotion: (v: boolean) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
      if (e.key === 'Tab' && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>('button, input, [href]')];
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => { window.removeEventListener('keydown', onKey, true); prev?.focus(); };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-40 flex items-end justify-center lg:items-center">
          <motion.div className="absolute inset-0 bg-black/40" onClick={onClose}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: DUR.base }} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-title"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: DUR.slow, ease: EASE_STANDARD }}
            className="glass-thick relative max-h-[85dvh] w-full overflow-y-auto !rounded-b-none p-6 pb-[calc(env(safe-area-inset-bottom)+24px)] lg:max-w-[560px] lg:!rounded-[28px] lg:p-8"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/40 lg:hidden" aria-hidden />
            <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full hover:bg-white/10">
              <X className="size-5" aria-hidden />
            </button>
            <h2 id="about-title" className="text-xl font-semibold">About Blackjack21</h2>
            <div className="mt-3 space-y-4 text-sm leading-6 text-white/72">
              <p className="rounded-[12px] bg-black/25 p-3 text-white">Practice tool. No real money. Play money only, for practice.</p>
              <section>
                <h3 className="font-semibold text-white">House rules</h3>
                <ul className="list-disc pl-5">
                  <li>6 decks, reshuffled at 75% penetration</li>
                  <li>Dealer stands on all 17s (S17), peeks for blackjack</li>
                  <li>Blackjack pays 3:2 · insurance pays 2:1</li>
                  <li>Double on any two cards, double after split allowed</li>
                  <li>Split up to 4 hands; split aces get one card, no resplit</li>
                  <li>No surrender · bets 10–500 · bankroll 1,000 play chips</li>
                </ul>
              </section>
              <section>
                <h3 className="font-semibold text-white">Keyboard</h3>
                <p>H hit · S stand · D double · P split · Enter deal · ? hint · C count panel · 1–4 chips</p>
              </section>
              <section>
                <h3 className="font-semibold text-white">Cards</h3>
                <p>Cards come from the free Deck of Cards API. If it is unreachable, an offline shoe takes over automatically.</p>
              </section>
              <label className="flex h-12 items-center justify-between border-t border-white/10 pt-2 text-white">
                <span>Reduce motion</span>
                <input type="checkbox" className="size-5 accent-[#f5c451]" checked={reducedMotion} onChange={(e) => setReducedMotion(e.target.checked)} />
              </label>
              <p className="text-xs">{DISCLAIMER}</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
