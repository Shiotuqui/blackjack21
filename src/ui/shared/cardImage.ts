import type { Card } from '../../engine/cards';

const IMG = 'https://deckofcardsapi.com/static/img';
export const BACK_URL = `${IMG}/back.png`;

/** API image when present (ApiShoe cards keep images.svg). Offline cards have none → CSS face. */
export function cardImage(card: Card): string | null {
  return card.image ?? null;
}

/** Builds the API URL from a code (AD → aceDiamonds quirk). Used only as a hint, never for offline cards. */
export function imageUrlFromCode(code: string): string {
  return code === 'AD' ? `${IMG}/aceDiamonds.svg` : `${IMG}/${code}.svg`;
}
