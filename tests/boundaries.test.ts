import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Atlas's dependency rules (docs/architecture/overview.md): pure layers never import UI, React or motion.
const SRC = resolve(__dirname, '../src');
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : [];
  });
const imports = (file: string) =>
  [...readFileSync(file, 'utf8').matchAll(/^\s*(?:import|export)[^'"]*?from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1] as string);

const ALLOWED: Record<string, string[]> = {
  engine: ['engine', 'data'],
  shoe: ['shoe', 'engine'],
  strategy: ['strategy', 'engine', 'data'],
  sim: ['sim', 'strategy', 'shoe', 'engine'],
};

describe('module boundaries', () => {
  for (const layer of Object.keys(ALLOWED)) {
    it(`${layer}/ only imports ${ALLOWED[layer]!.join(', ')}`, () => {
      for (const f of files(join(SRC, layer))) {
        const src = readFileSync(f, 'utf8');
        for (const spec of imports(f)) {
          expect(spec, `${f} imports ${spec}`).not.toMatch(/^(react|react-dom|motion|lucide-react)(\/|$)/);
          if (spec.startsWith('.')) {
            const target = resolve(join(f, '..'), spec);
            const top = target.slice(SRC.length + 1).split('/')[0];
            expect(ALLOWED[layer], `${f} imports ${spec}`).toContain(top);
          }
        }
        expect(src, `${f} touches the DOM`).not.toMatch(/\b(window|document)\./);
        if (!f.endsWith('apiShoe.ts')) expect(src, `${f} uses fetch`).not.toMatch(/\bfetch\(/);
      }
    });
  }
  it('nothing imports ui/', () => {
    for (const f of files(SRC).filter((x) => !x.includes('/ui/') && !/App\.tsx|main\.tsx/.test(x)))
      for (const spec of imports(f)) expect(spec).not.toMatch(/(^|\/)ui\//);
  });
  it('the browser bundle never imports functions code or server SDKs', () => {
    for (const f of files(SRC))
      for (const spec of imports(f)) {
        expect(spec, `${f} imports ${spec}`).not.toMatch(/^(@anthropic-ai\/sdk|@netlify\/|yaml$)/);
        expect(spec, `${f} imports ${spec}`).not.toMatch(/(^|\/)netlify\//);
      }
  });
  it('functions never import the app UI', () => {
    const FN = resolve(__dirname, '../netlify/functions');
    const fnFiles = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => {
        const p = join(dir, f);
        return statSync(p).isDirectory() ? fnFiles(p) : /\.m?ts$/.test(f) ? [p] : [];
      });
    for (const f of fnFiles(FN)) for (const spec of imports(f)) expect(spec, `${f} imports ${spec}`).not.toMatch(/(^|\/)(src|ui)\//);
  });
});
