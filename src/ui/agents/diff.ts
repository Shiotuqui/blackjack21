// Tiny line diff for the changes panel: common prefix/suffix trim + LCS on the middle.
export type DiffLine = { type: 'ctx' | 'add' | 'del'; text: string; a?: number; b?: number };
export interface Hunk {
  header: string;
  lines: DiffLine[];
}

const MAX_CELLS = 4_000_000;

export const splitLines = (s: string | null): string[] => {
  if (!s) return [];
  const lines = s.split(/\r?\n/);
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
};

/** Full line-by-line diff of `before` → `after` (null = file absent). */
export function diffLines(before: string | null, after: string | null): DiffLine[] {
  const a = splitLines(before);
  const b = splitLines(after);
  let pre = 0;
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
  let suf = 0;
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
  const am = a.slice(pre, a.length - suf);
  const bm = b.slice(pre, b.length - suf);

  const mid: DiffLine[] = [];
  if ((am.length + 1) * (bm.length + 1) > MAX_CELLS) {
    am.forEach((t) => mid.push({ type: 'del', text: t }));
    bm.forEach((t) => mid.push({ type: 'add', text: t }));
  } else {
    const n = am.length;
    const m = bm.length;
    const w = m + 1;
    const dp = new Uint32Array((n + 1) * w);
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--)
        dp[i * w + j] = am[i] === bm[j] ? dp[(i + 1) * w + j + 1]! + 1 : Math.max(dp[(i + 1) * w + j]!, dp[i * w + j + 1]!);
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && am[i] === bm[j]) {
        mid.push({ type: 'ctx', text: am[i]! });
        i++;
        j++;
      } else if (i < n && (j === m || dp[(i + 1) * w + j]! >= dp[i * w + j + 1]!)) {
        mid.push({ type: 'del', text: am[i++]! });
      } else {
        mid.push({ type: 'add', text: bm[j++]! });
      }
    }
  }
  const all: DiffLine[] = [
    ...a.slice(0, pre).map((text) => ({ type: 'ctx' as const, text })),
    ...mid,
    ...a.slice(a.length - suf).map((text) => ({ type: 'ctx' as const, text })),
  ];
  let ai = 1;
  let bi = 1;
  for (const l of all) {
    if (l.type !== 'add') l.a = ai++;
    if (l.type !== 'del') l.b = bi++;
  }
  return all;
}

export function countChanges(lines: DiffLine[]): { added: number; removed: number } {
  let added = 0;
  let removed = 0;
  for (const l of lines) {
    if (l.type === 'add') added++;
    else if (l.type === 'del') removed++;
  }
  return { added, removed };
}

/** Groups a diff into unified-diff hunks with `context` lines around each change. */
export function toHunks(lines: DiffLine[], context = 3): Hunk[] {
  const keep = new Array<boolean>(lines.length).fill(false);
  lines.forEach((l, i) => {
    if (l.type === 'ctx') return;
    for (let k = Math.max(0, i - context); k <= Math.min(lines.length - 1, i + context); k++) keep[k] = true;
  });
  const hunks: Hunk[] = [];
  let cur: DiffLine[] | null = null;
  lines.forEach((l, i) => {
    if (keep[i]) (cur ??= []).push(l);
    else if (cur) {
      hunks.push(makeHunk(cur));
      cur = null;
    }
  });
  if (cur) hunks.push(makeHunk(cur));
  return hunks;
}

function makeHunk(lines: DiffLine[]): Hunk {
  const aLines = lines.filter((l) => l.type !== 'add');
  const bLines = lines.filter((l) => l.type !== 'del');
  const aStart = aLines[0]?.a ?? lines.find((l) => l.a !== undefined)?.a ?? 0;
  const bStart = bLines[0]?.b ?? 0;
  return { header: `@@ -${aLines.length ? aStart : 0},${aLines.length} +${bLines.length ? bStart : 0},${bLines.length} @@`, lines };
}
