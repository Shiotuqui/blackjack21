// Minimal, safe Markdown subset for agent replies: paragraphs, headings, lists, code blocks,
// **bold**, *italic*, `code`. Produces plain data; Markdown.tsx renders it as React elements.
export type Inline = { type: 'text' | 'bold' | 'em' | 'code'; text: string };
export type Block =
  | { type: 'p'; inlines: Inline[] }
  | { type: 'h'; level: number; inlines: Inline[] }
  | { type: 'ul' | 'ol'; items: Inline[][] }
  | { type: 'code'; lang: string; text: string };

export function parseInline(s: string): Inline[] {
  const out: Inline[] = [];
  const re = /(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\s][^*\n]*\*|_[^_\s][^_\n]*_)/g;
  let last = 0;
  for (const m of s.matchAll(re)) {
    const tok = m[0];
    const i = m.index;
    // `_x_` inside words (snake_case) is not emphasis
    if (tok.startsWith('_') && !tok.startsWith('__') && i > 0 && /\w/.test(s[i - 1]!)) continue;
    if (i > last) out.push({ type: 'text', text: s.slice(last, i) });
    if (tok.startsWith('`')) out.push({ type: 'code', text: tok.slice(1, -1) });
    else if (tok.startsWith('**') || tok.startsWith('__')) out.push({ type: 'bold', text: tok.slice(2, -2) });
    else out.push({ type: 'em', text: tok.slice(1, -1) });
    last = i + tok.length;
  }
  if (last < s.length) out.push({ type: 'text', text: s.slice(last) });
  return out;
}

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: 'p', inlines: parseInline(para.join(' ')) });
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const fence = /^\s*```\s*([\w+-]*)/.exec(line);
    if (fence) {
      flush();
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i]!)) body.push(lines[i++]!);
      blocks.push({ type: 'code', lang: fence[1] ?? '', text: body.join('\n') });
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      flush();
      blocks.push({ type: 'h', level: h[1]!.length, inlines: parseInline(h[2]!) });
      continue;
    }
    const li = /^\s*([-*+]|\d+[.)])\s+(.*)$/.exec(line);
    if (li) {
      flush();
      const kind = /\d/.test(li[1]!) ? 'ol' : 'ul';
      const prev = blocks[blocks.length - 1];
      if (prev && prev.type === kind) prev.items.push(parseInline(li[2]!));
      else blocks.push({ type: kind, items: [parseInline(li[2]!)] });
      continue;
    }
    if (!line.trim()) {
      flush();
      continue;
    }
    // continuation line of a list item
    const prev = blocks[blocks.length - 1];
    if (!para.length && /^\s{2,}\S/.test(line) && prev && (prev.type === 'ul' || prev.type === 'ol')) {
      prev.items[prev.items.length - 1]!.push({ type: 'text', text: ' ' }, ...parseInline(line.trim()));
      continue;
    }
    para.push(line.trim());
  }
  flush();
  return blocks;
}
