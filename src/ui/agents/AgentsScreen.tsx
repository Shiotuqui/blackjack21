import { useCallback, useEffect, useState } from 'react';
import { KeyRound, Lock } from 'lucide-react';
import { ApiError, getRoster } from './api';
import { ChatPanel } from './ChatPanel';
import type { AgentInfo } from './types';

const KEY_STORAGE = 'bj21.agentsKey';
const SELECTED_STORAGE = 'bj21.agents.selected';
const ss = {
  get: (k: string) => { try { return globalThis.sessionStorage?.getItem(k) ?? ''; } catch { return ''; } },
  set: (k: string, v: string) => { try { if (v) globalThis.sessionStorage?.setItem(k, v); else globalThis.sessionStorage?.removeItem(k); } catch { /* ignore */ } },
};

// Static class names so Tailwind picks them up.
export const DOT: Record<string, string> = {
  yellow: 'bg-yellow-400', orange: 'bg-orange-400', red: 'bg-red-400', blue: 'bg-blue-400', green: 'bg-emerald-400',
  purple: 'bg-violet-400', cyan: 'bg-cyan-400', pink: 'bg-pink-400', gray: 'bg-slate-300',
};

export function AgentsScreen({ active }: { active: boolean }) {
  const [key, setKey] = useState(() => ss.get(KEY_STORAGE));
  const [roster, setRoster] = useState<AgentInfo[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState(() => ss.get(SELECTED_STORAGE) || 'orchestrator');
  const [attempt, setAttempt] = useState(0);

  const lock = useCallback((message: string | null = null) => {
    ss.set(KEY_STORAGE, '');
    setKey('');
    setRoster(null);
    setError(message);
  }, []);

  const onAuthError = useCallback(
    (e: ApiError) => (e.status === 401 ? lock('Wrong password — enter it again.') : setError(e.message)),
    [lock],
  );

  useEffect(() => {
    if (!active || !key || roster) return;
    let off = false;
    getRoster(key)
      .then((r) => { if (!off) { setRoster(r); setError(null); } })
      .catch((e: unknown) => {
        if (off) return;
        if (e instanceof ApiError && e.status === 401) lock('Wrong password — try again.');
        else setError((e as Error).message);
      });
    return () => { off = true; };
  }, [active, key, roster, lock, attempt]);

  if (!key) return <UnlockCard error={error} onUnlock={(k) => { ss.set(KEY_STORAGE, k); setError(null); setKey(k); }} />;

  if (!roster) {
    return (
      <div className="px-4 pt-4 lg:mx-auto lg:max-w-[1100px] lg:px-6 lg:pt-6">
        <div className="glass !rounded-[20px] p-4 text-sm" role={error ? 'alert' : 'status'}>
          {error ?? 'Connecting to the team…'}
          {error && (
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1); }} className="h-11 rounded-[12px] bg-white/15 px-4 font-medium hover:bg-white/20">Retry</button>
              <button type="button" onClick={() => lock()} className="h-11 rounded-[12px] px-4 font-medium text-white/72 hover:bg-white/10">Lock</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const agent = roster.find((a) => a.id === selected) ?? roster[0]!;
  const pick = (id: string) => { ss.set(SELECTED_STORAGE, id); setSelected(id); };

  return (
    <div className="flex flex-col gap-4 px-4 pb-8 pt-4 lg:mx-auto lg:grid lg:max-w-[1100px] lg:grid-cols-[280px_1fr] lg:items-start lg:gap-6 lg:px-6 lg:pt-6">
      <nav aria-label="Agents" className="glass flex flex-col gap-1 !rounded-[20px] p-2">
        <div className="flex items-center justify-between px-2 pb-1 pt-1">
          <h2 className="text-sm font-semibold">Team</h2>
          <button type="button" onClick={() => lock()} className="flex h-9 items-center gap-1.5 rounded-full px-3 text-xs text-white/72 hover:bg-white/10 hover:text-white">
            <Lock className="size-3.5" aria-hidden /> Lock
          </button>
        </div>
        <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {roster.map((a) => {
            const on = a.id === agent.id;
            return (
              <li key={a.id} className="shrink-0">
                <button
                  type="button"
                  aria-current={on ? 'true' : undefined}
                  onClick={() => pick(a.id)}
                  className={`flex w-full items-center gap-3 rounded-[12px] px-3 py-2 text-left transition-colors duration-[180ms] ${on ? 'bg-white/20 shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]' : 'hover:bg-white/10'}`}
                >
                  <span className={`size-2.5 shrink-0 rounded-full ${DOT[a.color] ?? DOT.gray}`} aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{a.name}</span>
                    <span className="block truncate text-xs text-white/72">
                      {a.id === 'orchestrator' ? 'Team lead — delegates for you' : a.role}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <ChatPanel key={agent.id} agentKey={key} agent={agent} onAuthError={onAuthError} />
    </div>
  );
}

function UnlockCard({ error, onUnlock }: { error: string | null; onUnlock: (key: string) => void }) {
  const [value, setValue] = useState('');
  return (
    <div className="px-4 pt-6 lg:mx-auto lg:max-w-[480px]">
      <form
        className="glass-thick flex flex-col gap-4 p-6"
        onSubmit={(e) => { e.preventDefault(); if (value.trim()) onUnlock(value.trim()); }}
      >
        <div className="flex items-center gap-3">
          <KeyRound className="size-5 text-accent" aria-hidden />
          <h2 className="text-lg font-semibold">Agents console</h2>
        </div>
        <p className="text-sm text-white/72">
          Chat with Ace and the team. They can propose changes to this app; you review them and commit to main, and Netlify redeploys.
        </p>
        <label className="flex flex-col gap-1.5 text-sm">
          <span>Password</span>
          <input
            type="password"
            autoComplete="current-password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="h-11 rounded-[12px] border border-white/20 bg-black/25 px-3 text-white placeholder:text-white/56"
            aria-describedby={error ? 'unlock-error' : undefined}
          />
        </label>
        {error && <p id="unlock-error" role="alert" className="text-sm text-lose">{error}</p>}
        <button type="submit" disabled={!value.trim()} className="h-11 rounded-[12px] bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover disabled:opacity-50">
          Unlock
        </button>
        <p className="text-xs text-white/56">The password is kept for this browser tab only.</p>
      </form>
    </div>
  );
}
