import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calculator } from 'lucide-react';
import { DUR } from '../../styles/motion';
import { ActionBar } from './ActionBar';
import { BankrollDisplay } from './BankrollBar';
import { BetControls } from './BetControls';
import { CountPanel } from './CountPanel';
import { DealerArea } from './DealerArea';
import { HintPanel } from './HintPanel';
import { InsurancePrompt } from './InsurancePrompt';
import { OfflineNotice } from './OfflineNotice';
import { PlayerHands } from './PlayerHands';
import { useTable } from './useTable';

const fmt = new Intl.NumberFormat('en-US');
const CHIP_KEYS: Record<string, number> = { '1': 5, '2': 10, '3': 25, '4': 100, '5': 500 };

export function TableScreen({ active, blocked }: { active: boolean; blocked: boolean }) {
  const t = useTable();
  const { round, rules } = t;
  const dockRef = useRef<HTMLDivElement>(null);
  const [settled, setSettled] = useState(0);

  useEffect(() => {
    if (round.events.some((e) => e.type === 'roundSettled')) setSettled((n) => n + 1);
  }, [round.events]);

  // Focus moves to the action dock at the player's turn.
  useEffect(() => {
    if (round.phase === 'playerTurn' && active) dockRef.current?.querySelector<HTMLElement>('button[aria-disabled="false"]')?.focus({ preventScroll: true });
  }, [round.phase, active]);

  // One keyboard handler: H/S/D/P/Enter/?/C and 1–5 chips; ignored while typing or when a sheet is open.
  useEffect(() => {
    if (!active || blocked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return;
      const k = e.key.toLowerCase();
      const between = round.phase === 'betting' || round.phase === 'roundOver';
      if (k === 'h') t.act('hit');
      else if (k === 's') t.act('stand');
      else if (k === 'd') t.act('double');
      else if (k === 'p') t.act('split');
      else if (k === 'c') t.setShowCount((v) => !v);
      else if (e.key === '?') t.setHintRevealed(true);
      else if (e.key === 'Enter') {
        if (el?.tagName === 'BUTTON') return; // let the focused button handle Enter
        if (round.phase === 'insurance') t.insurance(false);
        else if (between) t.deal();
        else return;
        e.preventDefault();
      } else if (between && CHIP_KEYS[e.key]) t.addChip(CHIP_KEYS[e.key]!);
      else if (round.phase === 'insurance' && (k === 'y' || k === 'n')) t.insurance(k === 'y');
      else return;
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, blocked, round.phase, t]);

  const between = round.phase === 'betting' || round.phase === 'roundOver';
  const activeHand = round.hands[round.activeHand];
  const insAmount = Math.floor((round.hands[0]?.bet ?? 0) / 2);
  const hinted = t.hintMode === 'always' && t.recommendation ? t.recommendation.action : null;

  const hint = (
    <HintPanel
      mode={t.hintMode} setMode={t.setHintMode} revealed={t.hintRevealed} onReveal={() => t.setHintRevealed(true)}
      rec={t.recommendation} insurance={round.phase === 'insurance'} feedback={t.feedback} accuracy={t.accuracy}
    />
  );
  const countPanel = (
    <CountPanel count={t.countSnap} remaining={t.remaining} total={52 * rules.decks} penetration={rules.penetration} />
  );

  return (
    <div className="pb-4 lg:pb-8">
      <div aria-live="polite" aria-atomic="true" className="sr-only-live">{t.live}</div>

      <div className="lg:mx-auto lg:grid lg:max-w-[1100px] lg:grid-cols-[1fr_320px] lg:gap-6 lg:px-6 lg:pt-6">
        {/* Left: table */}
        <div>
          {/* Phone bankroll strip */}
          <div className="flex items-center justify-between gap-2 px-4 py-2 text-sm tabular lg:hidden">
            <span>Bankroll <BankrollDisplay bankroll={round.bankroll} roundNet={round.roundNet} settledKey={settled} /></span>
            <OfflineNotice kind={t.shoeKind} onRetry={t.retryOnline} retrying={t.retrying} />
            <span className="flex items-center gap-1">
              Bet {fmt.format(between ? t.bet : round.hands.reduce((a, h) => a + h.bet, 0))}
              <button type="button" aria-pressed={t.showCount} aria-label="Toggle count panel (C)" onClick={() => t.setShowCount((v) => !v)}
                className={`grid size-11 place-items-center rounded-full ${t.showCount ? 'bg-white/20' : 'hover:bg-white/10'}`}>
                <Calculator className="size-5" aria-hidden />
              </button>
            </span>
          </div>

          <AnimatePresence initial={false}>
            {t.showCount && (
              <motion.div className="mx-4 mb-2 lg:hidden" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: DUR.base }}>
                {countPanel}
              </motion.div>
            )}
          </AnimatePresence>

          <DealerArea round={round} loading={t.shoeStatus === 'loading'} />
          <p className="my-3 text-center text-xs tracking-[0.2em] text-white/56" aria-hidden>BLACKJACK PAYS 3 TO 2 · DEALER STANDS ON ALL 17s</p>
          <section aria-label="Your hands" className="glass mx-4 flex flex-col items-center gap-3 p-4 lg:mx-0 lg:min-h-[260px] lg:justify-center">
            {t.shoeStatus === 'loading' && round.hands.length === 0 ? (
              <p className="text-sm text-white/72">Shuffling 6 decks…</p>
            ) : (
              <PlayerHands round={round} />
            )}
          </section>

          <div className="mx-4 mt-3 lg:hidden">{hint}</div>

          {/* Action dock: fixed thumb zone on phone, static on desktop */}
          <div className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] lg:static lg:mx-auto lg:mt-6 lg:w-fit lg:px-0 lg:pb-0">
            <div className="glass-thick mx-auto max-w-xl p-2 lg:max-w-none lg:p-3">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={round.phase === 'insurance' ? 'ins' : between ? 'bet' : 'act'}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: DUR.fast }}>
                  {round.phase === 'insurance' ? (
                    <InsurancePrompt amount={insAmount} canAfford={round.bankroll >= insAmount && insAmount > 0} onAnswer={t.insurance} />
                  ) : between ? (
                    <BetControls bet={t.bet} bankroll={round.bankroll} maxBet={rules.maxBet} onChip={t.addChip} onClear={t.clearBet}
                      onDeal={t.deal} dealReason={t.dealReason} broke={t.broke} onReset={t.resetBankroll} busy={t.busy} />
                  ) : (
                    <ActionBar allowed={t.allowed} onAct={t.act} busy={t.busy} hinted={hinted} hand={activeHand}
                      bankroll={round.bankroll} handsCount={round.hands.length} maxHands={rules.maxSplitHands} dockRef={dockRef} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right column (desktop) */}
        <aside className="hidden flex-col gap-4 lg:flex">
          <section aria-label="Bankroll" className="glass flex flex-col gap-1 p-5">
            <span className="text-xs uppercase tracking-wide text-white/72">Bankroll</span>
            <BankrollDisplay bankroll={round.bankroll} roundNet={round.roundNet} settledKey={settled} large />
            <span className="text-xs text-white/72">play chips · bet {rules.minBet}–{rules.maxBet}</span>
            <div className="mt-1"><OfflineNotice kind={t.shoeKind} onRetry={t.retryOnline} retrying={t.retrying} /></div>
          </section>
          {hint}
          <div className="flex items-center justify-between px-1">
            <span className="text-sm">Count panel</span>
            <button type="button" role="switch" aria-checked={t.showCount} onClick={() => t.setShowCount((v) => !v)}
              className={`h-8 rounded-full px-3 text-xs font-medium ${t.showCount ? 'bg-accent text-accent-ink' : 'border border-white/20 bg-white/12'}`}>
              {t.showCount ? 'On' : 'Off'} (C)
            </button>
          </div>
          {t.showCount && countPanel}
        </aside>
      </div>
    </div>
  );
}
