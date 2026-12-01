import type { ReactNode } from 'react';
import { type Inline, parseMarkdown } from './markdown';

const inline = (xs: Inline[]): ReactNode[] =>
  xs.map((x, i) => {
    switch (x.type) {
      case 'bold':
        return <strong key={i} className="font-semibold">{x.text}</strong>;
      case 'em':
        return <em key={i}>{x.text}</em>;
      case 'code':
        return <code key={i} className="rounded bg-black/30 px-1 py-0.5 font-mono text-[0.9em]">{x.text}</code>;
      default:
        return x.text;
    }
  });

/** Renders the safe Markdown subset as React elements (text only — no raw HTML is ever injected). */
export function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-2 break-words">
      {parseMarkdown(text).map((b, i) => {
        switch (b.type) {
          case 'p':
            return <p key={i}>{inline(b.inlines)}</p>;
          case 'h':
            return <p key={i} className="font-semibold text-white">{inline(b.inlines)}</p>;
          case 'ul':
            return <ul key={i} className="list-disc space-y-1 pl-5">{b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}</ul>;
          case 'ol':
            return <ol key={i} className="list-decimal space-y-1 pl-5">{b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}</ol>;
          case 'code':
            return (
              <pre key={i} className="overflow-x-auto rounded-[8px] bg-black/40 p-3 font-mono text-xs leading-5">
                <code>{b.text}</code>
              </pre>
            );
        }
      })}
    </div>
  );
}
