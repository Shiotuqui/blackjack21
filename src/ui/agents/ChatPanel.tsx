import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Loader2, Send, Trash2 } from 'lucide-react';
import type { ApiError } from './api';
import { ChangesPanel } from './ChangesPanel';
import { Markdown } from './Markdown';
import type { AgentInfo, RunEvent } from './types';
import { useAgentChat } from './useAgentChat';

export function ChatPanel({ agentKey, agent, onAuthError }: { agentKey: string; agent: AgentInfo; onAuthError: (e: ApiError) => void }) {
  const chat = useAgentChat(agentKey, agent.id, onAuthError);
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const running = chat.run?.status === 'running';

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [chat.entries.length, chat.run?.events.length]);

  const submit = async () => {
    if (await chat.send(draft)) setDraft('');
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void submit();
    }
  };
  const hasChanges = chat.run && Object.keys(chat.run.changes).length > 0 && chat.run.status !== 'running';

  return (
    <section aria-labelledby="chat-title" className="flex min-w-0 flex-col gap-4">
      <div className="glass flex flex-col !rounded-[20px]">
        <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <div className="min-w-0">
            <h2 id="chat-title" className="text-md font-semibold">{agent.name}</h2>
            <p className="truncate text-xs text-white/72">{agent.id === 'orchestrator' ? 'Team lead — delegates to the specialists for you' : agent.role}</p>
          </div>
          <button
            type="button"
            onClick={() => { if (chat.entries.length === 0 || window.confirm(`Clear the chat with ${agent.name}?`)) chat.clear(); }}
            disabled={running}
            className="flex h-9 items-center gap-1.5 rounded-full px-3 text-xs text-white/72 hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <Trash2 className="size-3.5" aria-hidden /> Clear chat
          </button>
        </header>

        <div role="log" aria-live="polite" aria-label={`Conversation with ${agent.name}`} className="flex max-h-[60dvh] min-h-[200px] flex-col gap-3 overflow-y-auto px-4 py-4 text-sm leading-6">
          {chat.entries.length === 0 && !running && (
            <p className="text-white/72">
              {agent.id === 'orchestrator'
                ? 'Tell Ace what you want to change — Ace plans it and brings in the right teammates.'
                : `Ask ${agent.name} something, or ask for a change.`}
            </p>
          )}
          {chat.entries.map((e, i) =>
            e.role === 'user' ? (
              <div key={i} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-[16px] rounded-br-[6px] bg-white/15 px-3 py-2">{e.content}</div>
            ) : e.role === 'error' ? (
              <div key={i} role="alert" className="max-w-[85%] rounded-[16px] bg-black/30 px-3 py-2 text-lose">{e.content}</div>
            ) : (
              <div key={i} className="max-w-[92%] rounded-[16px] rounded-bl-[6px] bg-black/25 px-3 py-2">
                <span className="sr-only">{agent.name}: </span>
                <Markdown text={e.content} />
              </div>
            ),
          )}
          {chat.run && (running || chat.run.events.length > 0) && <Activity events={chat.run.events} running={running} name={agent.name} />}
          <div ref={endRef} />
        </div>

        {chat.error && <p role="alert" className="px-4 pb-2 text-sm text-lose">{chat.error}</p>}

        <form className="flex items-end gap-2 border-t border-white/10 p-3" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <label htmlFor="agent-input" className="sr-only">Message {agent.name}</label>
          <textarea
            id="agent-input"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
            placeholder={`Message ${agent.name} — Enter to send, Shift+Enter for a new line`}
            className="min-h-11 flex-1 resize-y rounded-[12px] border border-white/20 bg-black/25 px-3 py-2 text-sm text-white placeholder:text-white/56"
          />
          <button
            type="submit"
            disabled={chat.busy || !draft.trim()}
            aria-label="Send"
            className="grid size-11 place-items-center rounded-[12px] bg-accent text-accent-ink hover:bg-accent-hover disabled:opacity-50"
          >
            {chat.busy ? <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden /> : <Send className="size-5" aria-hidden />}
          </button>
        </form>
      </div>
      {hasChanges && chat.run && <ChangesPanel key={chat.run.runId} agentKey={agentKey} run={chat.run} onCommitted={chat.setRun} onAuthError={onAuthError} />}
    </section>
  );
}

function Activity({ events, running, name }: { events: RunEvent[]; running: boolean; name: string }) {
  const [open, setOpen] = useState(running);
  useEffect(() => setOpen(running), [running]);
  const last = events[events.length - 1];
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="rounded-[12px] bg-black/20 px-3 py-2 text-xs text-white/72">
      <summary className="cursor-pointer select-none">
        {running ? (
          <span className="inline-flex items-center gap-1.5">
            <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden />
            {name} is working{last ? ` — ${last.text}` : '…'}
          </span>
        ) : (
          `Activity (${events.length} steps)`
        )}
      </summary>
      {events.length > 0 && (
        <ol className="mt-2 space-y-1 border-l border-white/15 pl-3">
          {events.map((e, i) => (
            <li key={i} className={e.kind === 'error' ? 'text-lose' : e.kind === 'change' ? 'text-accent' : e.kind === 'delegate' ? 'text-white' : ''}>
              {e.text}
            </li>
          ))}
        </ol>
      )}
    </details>
  );
}
