import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { type Action, allowedActions, dealBlockReason } from '../../engine/actions';
import { type Card, cardName } from '../../engine/cards';
import { handValue } from '../../engine/hand';
import { type GameEvent, type RoundState, type UiEvent, reduce } from '../../engine/round';
import { DEFAULT_RULES } from '../../engine/rules';
import { ApiShoe } from '../../shoe/apiShoe';
import { LocalShoe } from '../../shoe/localShoe';
import type { Shoe } from '../../shoe/types';
import { recommend } from '../../strategy/basic';
import { INITIAL_COUNT, applyEvents, snapshot } from '../../strategy/count';
import type { CountSnapshot, CountState, Recommendation } from '../../strategy/types';
import { KEYS, load, save } from '../../lib/storage';
import { DELAY_MS } from '../../styles/motion';
import { persistBankroll, restoreRound } from './persistence';
import { toast } from '../shared/toast';

export const RULES = DEFAULT_RULES;
export type HintMode = 'always' | 'demand' | 'off';
export type ShoeStatus = 'loading' | 'ready';
export interface Accuracy { correct: number; total: number; streak: number }
export type Feedback =
  | { kind: 'correct'; id: number }
  | { kind: 'deviation'; id: number; rec: Recommendation | 'noInsurance' }
  | null;

interface TableState { round: RoundState; count: CountState }
type TableAction = { kind: 'game'; e: GameEvent } | { kind: 'resetCount' };

function tableReducer(s: TableState, a: TableAction): TableState {
  if (a.kind === 'resetCount') return { ...s, count: INITIAL_COUNT };
  const round = reduce(s.round, a.e, RULES);
  return { round, count: applyEvents(s.count, round.events) };
}

const isHintMode = (v: unknown): v is HintMode => v === 'always' || v === 'demand' || v === 'off';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const INIT_TIMEOUT_MS = 6000;
const fmt = new Intl.NumberFormat('en-US');

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('timeout')), ms);
    p.then((v) => { clearTimeout(t); res(v); }, (e: unknown) => { clearTimeout(t); rej(e); });
  });
}

function describe(events: readonly UiEvent[], round: RoundState): string {
  const parts: string[] = [];
  const multi = round.hands.length > 1;
  for (const e of events) {
    switch (e.type) {
      case 'cardDealt':
        if (e.to === 'player') {
          const h = round.hands[e.handIndex];
          const v = h ? handValue(h.cards) : null;
          parts.push(`You drew ${cardName(e.card)}${multi ? ` on hand ${e.handIndex + 1}` : ''}${v && h && h.cards.at(-1) === e.card ? `, total ${v.soft ? 'soft ' : ''}${v.total}` : ''}.`);
        } else if (e.faceUp) {
          parts.push(round.dealer.length <= 2 ? `Dealer shows ${cardName(e.card)}.` : `Dealer draws ${cardName(e.card)}, total ${handValue(round.dealer).total}.`);
        }
        break;
      case 'holeRevealed': parts.push(`Dealer reveals ${cardName(e.card)}, total ${handValue(round.dealer.slice(0, 2)).total}.`); break;
      case 'handSplit': parts.push('Hand split.'); break;
      case 'handDoubled': parts.push('Bet doubled.'); break;
      case 'handBusted': parts.push(multi ? `Hand ${e.handIndex + 1} busts.` : 'Bust.'); break;
      case 'blackjack': parts.push(e.who === 'player' ? 'Blackjack!' : 'Dealer has blackjack.'); break;
      case 'dealerBusted': parts.push('Dealer busts.'); break;
      case 'roundSettled':
        parts.push(e.roundNet > 0 ? `You win ${fmt.format(e.roundNet)}.` : e.roundNet < 0 ? `You lose ${fmt.format(-e.roundNet)}.` : 'Push.');
        break;
      case 'rejected': break;
    }
  }
  if (round.phase === 'insurance' && events.some((e) => e.type === 'cardDealt')) parts.push('Dealer shows an Ace. Insurance?');
  return parts.join(' ');
}

export function useTable() {
  const [st, dispatch] = useReducer(tableReducer, undefined, () => ({
    round: restoreRound(RULES.startingBankroll),
    count: INITIAL_COUNT,
  }));
  const { round, count } = st;
  const [bet, setBetRaw] = useState(() => load(KEYS.bet, 0, isNum));
  const [shoeKind, setShoeKind] = useState<'api' | 'local'>('api');
  const [shoeStatus, setShoeStatus] = useState<ShoeStatus>('loading');
  const [remaining, setRemaining] = useState(52 * RULES.decks);
  const [busy, setBusy] = useState(false);
  const [hintMode, setHintModeRaw] = useState<HintMode>(() => load(KEYS.hintMode, 'always', isHintMode));
  const [hintRevealed, setHintRevealed] = useState(false);
  const [showCount, setShowCountRaw] = useState(() => load(KEYS.countPanel, false));
  const [accuracy, setAccuracy] = useState<Accuracy>({ correct: 0, total: 0, streak: 0 });
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [live, setLive] = useState('');
  const [retrying, setRetrying] = useState(false);

  const shoeRef = useRef<Shoe | null>(null);
  const roundRef = useRef(round);
  roundRef.current = round;
  const busyRef = useRef(false);
  const fbId = useRef(0);

  const setBusyBoth = (b: boolean) => { busyRef.current = b; setBusy(b); };
  const setHintMode = (m: HintMode) => { setHintModeRaw(m); save(KEYS.hintMode, m); };
  const setShowCount = (fn: (v: boolean) => boolean) => setShowCountRaw((v) => { const n = fn(v); save(KEYS.countPanel, n); return n; });

  // ---- shoe lifecycle -------------------------------------------------------------------------
  const goOffline = useCallback((why: string) => {
    shoeRef.current = new LocalShoe({ decks: RULES.decks });
    setShoeKind('local');
    setRemaining(shoeRef.current.remaining);
    dispatch({ kind: 'resetCount' });
    toast('Card service unreachable — playing with an offline shoe. Count reset.', 'error');
    console.warn('[shoe] offline fallback:', why);
  }, []);

  const connectApi = useCallback(async (): Promise<boolean> => {
    const api = new ApiShoe({ decks: RULES.decks });
    try {
      await withTimeout(api.init(), INIT_TIMEOUT_MS);
      shoeRef.current = api;
      setShoeKind('api');
      setRemaining(api.remaining);
      dispatch({ kind: 'resetCount' });
      return true;
    } catch (e) {
      return Promise.reject(e);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    connectApi()
      .catch((e: unknown) => { if (alive) goOffline(String(e)); })
      .finally(() => { if (alive) setShoeStatus('ready'); });
    return () => { alive = false; };
  }, [connectApi, goOffline]);

  const retryOnline = useCallback(async () => {
    const ph = roundRef.current.phase;
    if (ph !== 'betting' && ph !== 'roundOver') { toast('Finish the round first, then retry.'); return; }
    setRetrying(true);
    try {
      await connectApi();
      toast('Back online — fresh 6-deck shoe. Count reset.');
    } catch {
      toast('Still offline. Keep playing with the offline shoe.', 'error');
    } finally {
      setRetrying(false);
    }
  }, [connectApi]);

  /** Draw n cards; on API failure swap to LocalShoe and draw there (cards in play stay). */
  const draw = useCallback(async (n: number): Promise<Card[]> => {
    const shoe = shoeRef.current ?? new LocalShoe({ decks: RULES.decks });
    shoeRef.current = shoe;
    try {
      const cards = await shoe.draw(n);
      setRemaining(shoe.remaining);
      return cards;
    } catch (e) {
      if (shoe.kind === 'api') {
        goOffline(String(e));
        const local = shoeRef.current!;
        const cards = await local.draw(n);
        setRemaining(local.remaining);
        return cards;
      }
      // Local shoe ran dry mid-round (can't happen at 75% penetration, but stay safe).
      await shoe.shuffle();
      const cards = await shoe.draw(n);
      setRemaining(shoe.remaining);
      return cards;
    }
  }, [goOffline]);

  const run = useCallback(async (make: () => Promise<GameEvent | null>) => {
    if (busyRef.current) return;
    setBusyBoth(true);
    try {
      const e = await make();
      if (e) dispatch({ kind: 'game', e });
    } catch (err) {
      toast('Something went wrong drawing cards. Try again.', 'error');
      console.error(err);
    } finally {
      setBusyBoth(false);
    }
  }, []);

  // ---- derived ---------------------------------------------------------------------------------
  const allowed = useMemo(() => allowedActions(round, RULES), [round]);
  const countSnap: CountSnapshot = snapshot(count, remaining);
  const activeHand = round.hands[round.activeHand];
  const dealerUp = round.dealer[0];
  const recommendation: Recommendation | null = useMemo(() => {
    if (round.phase !== 'playerTurn' || !activeHand || !dealerUp) return null;
    return recommend({ hand: activeHand, value: handValue(activeHand.cards), dealerUp, allowed, rules: RULES, count: countSnap });
    // countSnap only matters for strategies that use it; basic ignores it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, allowed]);
  const betweenRounds = round.phase === 'betting' || round.phase === 'roundOver';
  const broke = betweenRounds && round.bankroll < RULES.minBet;
  const dealReason = shoeStatus === 'loading' ? 'Shuffling 6 decks…' : dealBlockReason(round.bankroll, bet, RULES);

  // ---- events → aria-live, feedback cleanup ---------------------------------------------------
  useEffect(() => {
    const text = describe(round.events, round);
    if (text) setLive(text);
  }, [round]);
  // Persist on every bankroll change (stakes are deducted when placed) so a reload mid-round forfeits it.
  useEffect(() => { persistBankroll(round.bankroll); }, [round.bankroll]);
  useEffect(() => { save(KEYS.bet, bet); }, [bet]);

  // ---- dealer turn pacing (controller owns timing, see ADR 0004) ------------------------------
  useEffect(() => {
    if (round.phase !== 'dealerTurn' || busy) return;
    const t = setTimeout(() => {
      void run(async () => ({ type: 'DEALER_HIT', card: (await draw(1))[0]! }));
    }, DELAY_MS.dealerDraw);
    return () => clearTimeout(t);
  }, [round, busy, run, draw]);

  // ---- decisions & accuracy -------------------------------------------------------------------
  const grade = useCallback((correct: boolean, rec: Recommendation | 'noInsurance') => {
    fbId.current++;
    setAccuracy((a) => ({ correct: a.correct + (correct ? 1 : 0), total: a.total + 1, streak: correct ? a.streak + 1 : 0 }));
    setFeedback(correct ? { kind: 'correct', id: fbId.current } : { kind: 'deviation', id: fbId.current, rec });
  }, []);

  const act = useCallback((a: Action) => {
    const s = roundRef.current;
    if (busyRef.current || !allowedActions(s, RULES).includes(a)) return;
    const h = s.hands[s.activeHand];
    const up = s.dealer[0];
    if (h && up) {
      const rec = recommend({ hand: h, value: handValue(h.cards), dealerUp: up, allowed: allowedActions(s, RULES), rules: RULES, count: snapshot(count, remaining) });
      grade(rec.action === a, rec);
    }
    setHintRevealed(false);
    void run(async () => {
      switch (a) {
        case 'hit': return { type: 'HIT', card: (await draw(1))[0]! };
        case 'double': return { type: 'DOUBLE', card: (await draw(1))[0]! };
        case 'split': { const [x, y] = await draw(2); return { type: 'SPLIT', cards: [x!, y!] }; }
        case 'stand': return { type: 'STAND' };
      }
    });
  }, [count, remaining, draw, grade, run]);

  const insurance = useCallback((take: boolean) => {
    if (roundRef.current.phase !== 'insurance' || busyRef.current) return;
    grade(!take, 'noInsurance');
    dispatch({ kind: 'game', e: { type: 'INSURANCE', take } });
  }, [grade]);

  const deal = useCallback(() => {
    const s = roundRef.current;
    if (busyRef.current || shoeStatus === 'loading') return;
    if (s.phase !== 'betting' && s.phase !== 'roundOver') return;
    if (dealBlockReason(s.bankroll, bet, RULES)) return;
    setFeedback(null);
    setHintRevealed(false);
    void run(async () => {
      const shoe = shoeRef.current;
      if (shoe && shoe.needsShuffle(RULES.penetration)) {
        try { await shoe.shuffle(); } catch { goOffline('shuffle failed'); }
        dispatch({ kind: 'resetCount' });
        setRemaining(shoeRef.current?.remaining ?? 312);
        toast('Reshuffling 6 decks · count reset');
      }
      const cards = await draw(4);
      if (s.phase === 'roundOver') dispatch({ kind: 'game', e: { type: 'NEW_ROUND' } });
      return { type: 'DEAL', bet, cards: [cards[0]!, cards[1]!, cards[2]!, cards[3]!] };
    });
  }, [bet, shoeStatus, draw, goOffline, run]);

  const addChip = useCallback((v: number) => {
    const s = roundRef.current;
    if (s.phase !== 'betting' && s.phase !== 'roundOver') return;
    setBetRaw((b) => {
      const next = b + v;
      return next > Math.min(RULES.maxBet, s.bankroll) ? b : next;
    });
  }, []);
  const clearBet = useCallback(() => setBetRaw(0), []);

  const resetBankroll = useCallback(() => {
    dispatch({ kind: 'game', e: { type: 'RESET_BANKROLL', amount: RULES.startingBankroll } });
    setBetRaw(0);
    setLive('Bankroll reset to 1,000 play chips.');
  }, []);

  // Clamp a remembered bet to what the bankroll allows after a loss.
  useEffect(() => {
    if (betweenRounds && bet > round.bankroll) setBetRaw(Math.min(round.bankroll, RULES.maxBet) - (Math.min(round.bankroll, RULES.maxBet) % 5));
  }, [betweenRounds, bet, round.bankroll]);

  return {
    rules: RULES, round, bet, allowed, busy, shoeKind, shoeStatus, remaining, countSnap, showCount, setShowCount,
    hintMode, setHintMode, hintRevealed, setHintRevealed, recommendation, accuracy, feedback, live,
    broke, dealReason, retrying, retryOnline,
    act, insurance, deal, addChip, clearBet, resetBankroll,
  };
}
export type TableController = ReturnType<typeof useTable>;
