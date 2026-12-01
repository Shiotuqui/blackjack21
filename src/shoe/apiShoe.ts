import { type Card, cardFromCode } from '../engine/cards';
import { type Shoe, ShoeError, pastCutCard } from './types';

const DEFAULT_BASE = 'https://deckofcardsapi.com/api/deck';
const BACKOFF_MS = [300, 900];
const TIMEOUT_MS = 5000;

interface ApiCard { code: string; image?: string; images?: { svg?: string; png?: string } }
interface ApiResponse { success: boolean; deck_id?: string; remaining?: number; cards?: ApiCard[]; error?: string }

const sleep = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

/** Shoe backed by the Deck of Cards API (create / shuffle / draw only — never piles, see ADR 0003). */
export class ApiShoe implements Shoe {
  readonly kind = 'api' as const;
  readonly decks: number;
  readonly total: number;
  remaining: number;
  deckId: string | null = null;
  private readonly baseUrl: string;
  private readonly fetchFn: typeof fetch;
  private readonly retries: number;
  private readonly backoff: readonly number[];

  constructor(o: { decks: number; baseUrl?: string; fetchFn?: typeof fetch; retries?: number; backoffMs?: readonly number[] }) {
    this.decks = o.decks;
    this.total = 52 * o.decks;
    this.remaining = this.total;
    this.baseUrl = o.baseUrl ?? DEFAULT_BASE;
    this.fetchFn = o.fetchFn ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
    this.retries = o.retries ?? 2;
    this.backoff = o.backoffMs ?? BACKOFF_MS;
  }

  /** One request with timeout; network errors/5xx retried ×retries with backoff. 404 → notFound (no retry). */
  private async call(path: string): Promise<ApiResponse> {
    let lastErr: ShoeError = new ShoeError('network', 'Request failed');
    for (let attempt = 0; attempt <= this.retries; attempt++) {
      if (attempt > 0) await sleep(this.backoff[attempt - 1] ?? 900);
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), TIMEOUT_MS) : null;
      try {
        const res = await this.fetchFn(`${this.baseUrl}/${path}`, ctrl ? { signal: ctrl.signal } : undefined);
        if (res.status === 404) throw new ShoeError('notFound', 'Deck not found');
        if (!res.ok) throw new ShoeError('network', `HTTP ${res.status}`);
        const data = (await res.json()) as ApiResponse;
        if (!data || typeof data !== 'object') throw new ShoeError('api', 'Bad response');
        return data;
      } catch (e) {
        if (e instanceof ShoeError && e.kind === 'notFound') throw e;
        lastErr = e instanceof ShoeError ? e : new ShoeError('network', e instanceof Error ? e.message : String(e));
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
    throw lastErr;
  }

  async init(): Promise<void> {
    const data = await this.call(`new/shuffle/?deck_count=${this.decks}`);
    if (!data.success || !data.deck_id) throw new ShoeError('api', data.error ?? 'Could not create shoe');
    this.deckId = data.deck_id;
    this.remaining = data.remaining ?? this.total;
  }

  async shuffle(): Promise<void> {
    if (!this.deckId) return this.init();
    try {
      const data = await this.call(`${this.deckId}/shuffle/`);
      if (!data.success) throw new ShoeError('api', data.error ?? 'Shuffle failed');
      this.remaining = data.remaining ?? this.total;
    } catch (e) {
      if (e instanceof ShoeError && e.kind === 'notFound') return this.init();
      throw e;
    }
  }

  async draw(n: number): Promise<Card[]> {
    if (!this.deckId) await this.init();
    let recreated = false;
    for (;;) {
      try {
        const data = await this.call(`${this.deckId}/draw/?count=${n}`);
        if (!data.success || !data.cards || data.cards.length < n) {
          // Not enough cards (edge case 10): never deal a partial hand — reshuffle and redraw once.
          if (!recreated) {
            recreated = true;
            await this.shuffle();
            continue;
          }
          throw new ShoeError('api', data.error ?? 'Draw failed');
        }
        this.remaining = data.remaining ?? Math.max(0, this.remaining - n);
        return data.cards.map((c) => cardFromCode(c.code, c.images?.svg ?? c.image));
      } catch (e) {
        if (e instanceof ShoeError && e.kind === 'notFound' && !recreated) {
          recreated = true;
          await this.init();
          continue;
        }
        throw e;
      }
    }
  }

  needsShuffle(penetration: number): boolean {
    return pastCutCard(this.remaining, this.total, penetration);
  }
}
