import { useCallback, useEffect, useRef, useState } from 'react';
import { load, save } from '../../lib/storage';
import { ApiError, getRun, startRun } from './api';
import type { ChatEntry, RunRecord } from './types';

export const POLL_MS = 1500;
const chatKey = (agentId: string) => `bj21.agents.chat.${agentId}`;
const lastRunKey = (agentId: string) => `bj21.agents.lastRun.${agentId}`;

const isEntries = (v: unknown): v is ChatEntry[] =>
  Array.isArray(v) && v.every((e) => typeof e === 'object' && e !== null && typeof (e as ChatEntry).content === 'string');

/** Chat history + the latest run (live events, reply, staged changes) for one agent. */
export function useAgentChat(key: string, agentId: string, onAuthError: (e: ApiError) => void) {
  const [entries, setEntries] = useState<ChatEntry[]>(() => load(chatKey(agentId), [], isEntries));
  const [run, setRun] = useState<RunRecord | null>(null);
  const [sending, setSending] = useState(false);
  const [pollError, setPollError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const live = useRef(0); // bumps on agent switch / unmount so stale polls stop

  const update = useCallback(
    (fn: (prev: ChatEntry[]) => ChatEntry[]) =>
      setEntries((prev) => {
        const next = fn(prev);
        save(chatKey(agentId), next);
        return next;
      }),
    [agentId],
  );

  const settle = useCallback(
    (r: RunRecord) => {
      if (r.status === 'running') return;
      update((prev) => {
        if (prev.some((e) => e.runId === r.runId && e.role !== 'user')) return prev;
        if (r.status === 'error') return [...prev, { role: 'error', content: r.error ?? 'The run failed.', runId: r.runId }];
        return [...prev, { role: 'assistant', content: r.reply ?? '(no reply)', runId: r.runId }];
      });
    },
    [update],
  );

  const poll = useCallback(
    (runId: string, gen: number) => {
      const tick = async () => {
        if (gen !== live.current) return;
        try {
          const r = await getRun(key, runId);
          if (gen !== live.current) return;
          setRun(r);
          setPollError(null);
          if (r.status === 'running') timer.current = setTimeout(tick, POLL_MS);
          else settle(r);
        } catch (e) {
          if (gen !== live.current) return;
          if (e instanceof ApiError && (e.status === 401 || e.status === 503)) return onAuthError(e);
          if (e instanceof ApiError && e.status === 404) {
            setPollError('This run is no longer available.');
            save(lastRunKey(agentId), null);
            return;
          }
          setPollError(`${(e as Error).message} Retrying…`);
          timer.current = setTimeout(tick, POLL_MS * 2);
        }
      };
      void tick();
    },
    [key, agentId, settle, onAuthError],
  );

  // agent switch: load its history and resume its latest run
  useEffect(() => {
    const gen = ++live.current;
    setEntries(load(chatKey(agentId), [], isEntries));
    setRun(null);
    setPollError(null);
    const last = load<string | null>(lastRunKey(agentId), null, (v): v is string | null => v === null || typeof v === 'string');
    if (last) poll(last, gen);
    return () => {
      live.current++;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [agentId, poll]);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || sending || run?.status === 'running') return false;
      const history = [...entries.filter((e) => e.role !== 'error'), { role: 'user' as const, content }]
        .map((e) => ({ role: e.role as 'user' | 'assistant', content: e.content }));
      setSending(true);
      setPollError(null);
      try {
        const { runId } = await startRun(key, agentId, history);
        update((prev) => [...prev, { role: 'user', content, runId }]);
        save(lastRunKey(agentId), runId);
        setRun({ runId, agentId, status: 'running', events: [], changes: {}, startedAt: Date.now() });
        poll(runId, live.current);
        return true;
      } catch (e) {
        if (e instanceof ApiError && (e.status === 401 || e.status === 503)) onAuthError(e);
        else setPollError((e as Error).message);
        return false;
      } finally {
        setSending(false);
      }
    },
    [key, agentId, entries, sending, run, update, poll, onAuthError],
  );

  const clear = useCallback(() => {
    live.current++;
    if (timer.current) clearTimeout(timer.current);
    update(() => []);
    save(lastRunKey(agentId), null);
    setRun(null);
    setPollError(null);
  }, [agentId, update]);

  return { entries, run, setRun, sending, busy: sending || run?.status === 'running', error: pollError, send, clear };
}
