import { type Card, cardFromCode } from '../src/engine/cards';
import { type Hand, newHand } from '../src/engine/hand';

export const c = (code: string): Card => cardFromCode(code);
export const cs = (...codes: string[]): Card[] => codes.map(c);
export const hand = (codes: string[], bet = 10, fromSplit = false): Hand => newHand(cs(...codes), bet, fromSplit);
export const deal4 = (a: string, b: string, d: string, e: string) => cs(a, b, d, e) as unknown as readonly [Card, Card, Card, Card];
