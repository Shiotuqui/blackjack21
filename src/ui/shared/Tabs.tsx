import type { KeyboardEvent } from 'react';

export type TabId = 'table' | 'simulate' | 'agents';
const TABS: { id: TabId; label: string }[] = [
  { id: 'table', label: 'Play' },
  { id: 'simulate', label: 'Simulate' },
  { id: 'agents', label: 'Agents' },
];

/** Segmented control (shadcn Tabs pattern): arrow keys move between tabs. */
export function Tabs({ value, onChange }: { value: TabId; onChange: (t: TabId) => void }) {
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const i = TABS.findIndex((t) => t.id === value);
    const next = TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length]!;
    onChange(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };
  return (
    <div role="tablist" aria-label="Screens" className="flex rounded-full bg-black/20 p-1" onKeyDown={onKey}>
      {TABS.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={active}
            aria-controls={`panel-${t.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={`h-9 rounded-full px-3 text-sm sm:px-4 font-medium transition-colors duration-[180ms] ${
              active ? 'bg-white/20 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]' : 'text-white/72 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
