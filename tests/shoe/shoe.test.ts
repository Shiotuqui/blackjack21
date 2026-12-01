import { describe, expect, it, vi } from 'vitest';
import { ApiShoe } from '../../src/shoe/apiShoe';
import { LocalShoe } from '../../src/shoe/localShoe';
import { ShoeError } from '../../src/shoe/types';

describe('LocalShoe', () => {
  it('is deterministic per seed and has 312 cards', () => {
    const a = new LocalShoe({ decks: 6, seed: 42 });
    const b = new LocalShoe({ decks: 6, seed: 42 });
    expect(a.total).toBe(312);
    expect(a.drawSync(10).map((x) => x.code)).toEqual(b.drawSync(10).map((x) => x.code));
  });
  it('stacked order and exhaustion', () => {
    const s = new LocalShoe({ decks: 1, stack: ['AS', '0H'] });
    expect(s.drawSync(2).map((x) => x.rank)).toEqual(['A', '10']);
    expect(() => s.drawSync(1)).toThrow(ShoeError);
  });
  it('needsShuffle at 75% penetration (edge 9)', () => {
    const s = new LocalShoe({ decks: 6, seed: 1 });
    s.drawSync(234);
    expect(s.needsShuffle(0.75)).toBe(false);
    s.drawSync(1);
    expect(s.needsShuffle(0.75)).toBe(true);
    s.shuffleSync();
    expect(s.remaining).toBe(312);
  });
});

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));
const apiCard = (code: string) => ({ code, images: { svg: `https://x/${code}.svg` }, image: `https://x/${code}.png` });

describe('ApiShoe', () => {
  it('creates a shoe and draws with svg images', async () => {
    const fetchFn = vi.fn((url: string) => {
      if (url.includes('new/shuffle')) return json({ success: true, deck_id: 'abc', remaining: 312 });
      return json({ success: true, cards: [apiCard('0H'), apiCard('AS')], remaining: 310 });
    });
    const s = new ApiShoe({ decks: 6, fetchFn: fetchFn as unknown as typeof fetch, backoffMs: [0, 0] });
    await s.init();
    const cards = await s.draw(2);
    expect(cards.map((x) => x.rank)).toEqual(['10', 'A']);
    expect(cards[0]?.image).toBe('https://x/0H.svg');
    expect(s.remaining).toBe(310);
  });
  it('retries network errors ×2 then fails', async () => {
    const fetchFn = vi.fn(() => Promise.reject(new TypeError('offline')));
    const s = new ApiShoe({ decks: 6, fetchFn: fetchFn as unknown as typeof fetch, backoffMs: [0, 0] });
    await expect(s.init()).rejects.toBeInstanceOf(ShoeError);
    expect(fetchFn).toHaveBeenCalledTimes(3);
  });
  it('404 deck → recreates shoe once and continues', async () => {
    let created = 0;
    const fetchFn = vi.fn((url: string) => {
      if (url.includes('new/shuffle')) { created++; return json({ success: true, deck_id: `d${created}`, remaining: 312 }); }
      if (url.includes('d1/')) return json({ success: false, error: 'Deck ID does not exist.' }, 404);
      return json({ success: true, cards: [apiCard('KS')], remaining: 311 });
    });
    const s = new ApiShoe({ decks: 6, fetchFn: fetchFn as unknown as typeof fetch, backoffMs: [0, 0] });
    await s.init();
    const cards = await s.draw(1);
    expect(cards[0]?.code).toBe('KS');
    expect(created).toBe(2);
  });
  it('success:false partial draw → reshuffle and redraw, never a partial hand (edge 10)', async () => {
    let draws = 0;
    const fetchFn = vi.fn((url: string) => {
      if (url.includes('new/shuffle')) return json({ success: true, deck_id: 'a', remaining: 1 });
      if (url.endsWith('/shuffle/')) return json({ success: true, remaining: 312 });
      draws++;
      if (draws === 1) return json({ success: false, cards: [apiCard('KS')], remaining: 0, error: 'Not enough cards' });
      return json({ success: true, cards: [apiCard('2S'), apiCard('3S')], remaining: 310 });
    });
    const s = new ApiShoe({ decks: 6, fetchFn: fetchFn as unknown as typeof fetch, backoffMs: [0, 0] });
    const cards = await s.draw(2);
    expect(cards).toHaveLength(2);
  });
});
