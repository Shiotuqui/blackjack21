import { describe, expect, it } from 'vitest';
import { countChanges, diffLines, toHunks } from '../../src/ui/agents/diff';
import { parseInline, parseMarkdown } from '../../src/ui/agents/markdown';

describe('diffLines', () => {
  it('marks a changed line with context and line numbers', () => {
    const d = diffLines('a\nb\nc\n', 'a\nB\nc\n');
    expect(d.map((l) => `${l.type}:${l.text}`)).toEqual(['ctx:a', 'del:b', 'add:B', 'ctx:c']);
    expect(d[1]).toMatchObject({ a: 2 });
    expect(d[2]).toMatchObject({ b: 2 });
    expect(countChanges(d)).toEqual({ added: 1, removed: 1 });
  });
  it('handles new and deleted files', () => {
    expect(countChanges(diffLines(null, 'x\ny'))).toEqual({ added: 2, removed: 0 });
    expect(countChanges(diffLines('x\ny\n', null))).toEqual({ added: 0, removed: 2 });
    expect(diffLines('same', 'same').every((l) => l.type === 'ctx')).toBe(true);
  });
  it('finds a minimal diff for insertions in the middle', () => {
    const before = ['1', '2', '3', '4', '5'].join('\n');
    const after = ['1', '2', 'x', '3', '4', 'y', '5'].join('\n');
    expect(countChanges(diffLines(before, after))).toEqual({ added: 2, removed: 0 });
  });
  it('groups hunks with 3 lines of context and unified headers', () => {
    const before = Array.from({ length: 20 }, (_, i) => `l${i + 1}`).join('\n');
    const after = before.replace('l2\n', 'L2\n').replace('l18', 'L18');
    const hunks = toHunks(diffLines(before, after));
    expect(hunks).toHaveLength(2);
    expect(hunks[0]!.header).toBe('@@ -1,5 +1,5 @@');
    expect(hunks[1]!.header).toBe('@@ -15,6 +15,6 @@');
    expect(toHunks(diffLines(null, 'a\nb'))[0]!.header).toBe('@@ -0,0 +1,2 @@');
  });
});

describe('markdown subset', () => {
  it('parses paragraphs, lists, code and bold', () => {
    const blocks = parseMarkdown('Hello **world**\nagain\n\n- one\n- `two`\n\n1. first\n2. second\n\n```ts\nconst x = 1;\n```\n## Title');
    expect(blocks.map((b) => b.type)).toEqual(['p', 'ul', 'ol', 'code', 'h']);
    expect(blocks[0]).toEqual({ type: 'p', inlines: [{ type: 'text', text: 'Hello ' }, { type: 'bold', text: 'world' }, { type: 'text', text: ' again' }] });
    expect(blocks[3]).toEqual({ type: 'code', lang: 'ts', text: 'const x = 1;' });
  });
  it('keeps HTML as plain text and leaves snake_case alone', () => {
    expect(parseInline('<img src=x onerror=alert(1)>')).toEqual([{ type: 'text', text: '<img src=x onerror=alert(1)>' }]);
    expect(parseInline('use snake_case_name here')).toEqual([{ type: 'text', text: 'use snake_case_name here' }]);
  });
});
