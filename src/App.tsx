import { useState } from 'react';
import { Info } from 'lucide-react';
import { AuroraBackground } from './components/ui/AuroraBackground';
import { AboutSheet } from './ui/shared/AboutSheet';
import { Disclaimer } from './ui/shared/Disclaimer';
import { FirstRunNotice } from './ui/shared/FirstRunNotice';
import { type TabId, Tabs } from './ui/shared/Tabs';
import { Toaster } from './ui/shared/Toaster';
import { useReducedMotionPref } from './ui/shared/useReducedMotionPref';
import { AgentsScreen } from './ui/agents/AgentsScreen';
import { SimScreen } from './ui/sim/SimScreen';
import { TableScreen } from './ui/table/TableScreen';
import { MotionConfig } from 'motion/react';

export default function App() {
  const [tab, setTab] = useState<TabId>('table');
  const [about, setAbout] = useState(false);
  const [reducedMotion, setReducedMotion] = useReducedMotionPref();

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <AuroraBackground />
      <header className="sticky top-0 z-20 pt-[env(safe-area-inset-top)]">
        <div className="glass-thin mx-4 mt-2 flex h-14 items-center justify-between gap-2 px-4 lg:mx-auto lg:h-16 lg:max-w-[1100px]">
          <span className="text-md font-semibold">Blackjack<span className="text-accent">21</span></span>
          <Tabs value={tab} onChange={setTab} />
          <button type="button" aria-label="About and rules" onClick={() => setAbout(true)} className="grid size-11 place-items-center rounded-full hover:bg-white/10">
            <Info className="size-5" aria-hidden />
          </button>
        </div>
      </header>
      <main className="min-h-dvh font-sans text-white">
        <FirstRunNotice />
        <div id="panel-table" role="tabpanel" aria-labelledby="tab-table" hidden={tab !== 'table'}>
          <TableScreen active={tab === 'table'} blocked={about} />
        </div>
        <div id="panel-simulate" role="tabpanel" aria-labelledby="tab-simulate" hidden={tab !== 'simulate'}>
          <SimScreen />
        </div>
        <div id="panel-agents" role="tabpanel" aria-labelledby="tab-agents" hidden={tab !== 'agents'}>
          <AgentsScreen active={tab === 'agents'} />
        </div>
        <Disclaimer className={tab === 'table' ? 'mb-40 lg:mb-0' : ''} />
      </main>
      <Toaster />
      <AboutSheet open={about} onClose={() => setAbout(false)} reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} />
    </MotionConfig>
  );
}
