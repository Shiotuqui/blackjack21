import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '../..');
const pairs: [string, string][] = [
  ['src/data/house-rules.json', 'docs/blackjack/house-rules.json'],
  ['src/data/basic-strategy.json', 'docs/blackjack/strategy/basic-strategy.json'],
  ['src/data/deviations.json', 'docs/blackjack/strategy/deviations.json'],
  ['src/data/why-hints.json', 'docs/blackjack/teaching/why-hints.json'],
];

describe('src/data mirrors docs/blackjack', () => {
  for (const [copy, original] of pairs)
    it(copy, () => expect(readFileSync(resolve(root, copy), 'utf8')).toBe(readFileSync(resolve(root, original), 'utf8')));
});
