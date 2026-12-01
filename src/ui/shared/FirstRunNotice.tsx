import { useState } from 'react';
import { Info } from 'lucide-react';
import { KEYS, load, save } from '../../lib/storage';
import { DISCLAIMER } from './Disclaimer';

export function FirstRunNotice() {
  const [open, setOpen] = useState(() => !load(KEYS.firstRunDone, false));
  if (!open) return null;
  return (
    <div role="region" aria-label="Practice only notice" className="glass-thick mx-4 mt-3 flex items-start gap-3 !rounded-[20px] p-4 lg:mx-auto lg:max-w-[1100px]">
      <Info className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
      <p className="flex-1 text-sm">{DISCLAIMER}</p>
      <button
        type="button"
        onClick={() => { save(KEYS.firstRunDone, true); setOpen(false); }}
        className="h-11 rounded-[12px] bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
      >
        Got it
      </button>
    </div>
  );
}
