import { useMemo, useState } from 'react';
import { ExternalLink, GitCommitHorizontal } from 'lucide-react';
import { ApiError, commitRun } from './api';
import { countChanges, diffLines, toHunks } from './diff';
import type { RunRecord, StagedChange } from './types';

export const CONFIRM_TEXT = 'This pushes to main and Netlify will redeploy.';

export function defaultCommitMessage(changes: StagedChange[]): string {
  const sums = [...new Set(changes.map((c) => c.summary.trim()).filter(Boolean))];
  if (sums.length === 1) return sums[0]!;
  return `Agent changes: ${changes.length} files\n\n${changes.map((c) => `- ${c.path}: ${c.summary}`).join('\n')}`;
}

export function ChangesPanel({ agentKey, run, onCommitted, onAuthError }: {
  agentKey: string;
  run: RunRecord;
  onCommitted: (r: RunRecord) => void;
  onAuthError: (e: ApiError) => void;
}) {
  const changes = useMemo(() => Object.values(run.changes).sort((a, b) => a.path.localeCompare(b.path)), [run.changes]);
  const [message, setMessage] = useState(() => defaultCommitMessage(changes));
  const [state, setState] = useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  const committed = run.status === 'committed' ? run.commit : undefined;

  const commit = async () => {
    if (!window.confirm(CONFIRM_TEXT)) return;
    setState({ busy: true, error: null });
    try {
      const res = await commitRun(agentKey, run.runId, message);
      onCommitted({ ...run, status: 'committed', commit: { ...res, message } });
      setState({ busy: false, error: null });
    } catch (e) {
      if (e instanceof ApiError && (e.status === 401 || e.status === 503)) onAuthError(e);
      setState({ busy: false, error: (e as Error).message });
    }
  };

  return (
    <section aria-labelledby="changes-title" className="glass flex flex-col gap-3 !rounded-[20px] p-4">
      <h2 id="changes-title" className="text-md font-semibold">
        {committed ? 'Committed changes' : 'Proposed changes'} <span className="text-sm font-normal text-white/72">({changes.length} {changes.length === 1 ? 'file' : 'files'})</span>
      </h2>
      <ul className="flex flex-col gap-2">
        {changes.map((c) => <FileDiff key={c.path} change={c} />)}
      </ul>
      {committed ? (
        <div role="status" className="rounded-[12px] bg-black/25 p-3 text-sm">
          <p>
            Committed{' '}
            <a href={committed.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-mono text-accent underline">
              {committed.sha.slice(0, 7)} <ExternalLink className="size-3.5" aria-hidden />
            </a>{' '}
            to main.
          </p>
          <p className="mt-1 text-white/72">Netlify is redeploying (≈1–2 min). Reload after it finishes.</p>
        </div>
      ) : (
        <>
          <label className="flex flex-col gap-1.5 text-sm">
            <span>Commit message</span>
            <textarea
              rows={Math.min(6, message.split('\n').length + 1)}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="resize-y rounded-[12px] border border-white/20 bg-black/25 px-3 py-2 font-mono text-xs text-white"
            />
          </label>
          {state.error && <p role="alert" className="text-sm text-lose">{state.error}</p>}
          <button
            type="button"
            onClick={() => void commit()}
            disabled={state.busy || !message.trim()}
            className="flex h-11 items-center justify-center gap-2 self-start rounded-[12px] bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover disabled:opacity-50"
          >
            <GitCommitHorizontal className="size-5" aria-hidden />
            {state.busy ? 'Committing…' : 'Commit to main'}
          </button>
        </>
      )}
    </section>
  );
}

function FileDiff({ change }: { change: StagedChange }) {
  const lines = useMemo(() => diffLines(change.original, change.content), [change.original, change.content]);
  const { added, removed } = countChanges(lines);
  const [open, setOpen] = useState(false);
  const kind = change.content === null ? 'deleted' : change.original === null ? 'new' : 'modified';
  return (
    <li className="rounded-[12px] bg-black/20">
      <details onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
          <span className="break-all font-mono text-xs">{change.path}</span>
          <span className="text-xs text-white/56">{kind}</span>
          <span className="tabular ml-auto text-xs">
            <span className="text-win" aria-label={`${added} lines added`}>+{added}</span>{' '}
            <span className="text-lose" aria-label={`${removed} lines removed`}>−{removed}</span>
          </span>
          <span className="w-full text-xs text-white/72">{change.summary} <span className="text-white/56">· {change.by}</span></span>
        </summary>
        {open && (
          <pre className="max-h-[50dvh] overflow-auto border-t border-white/10 py-2 font-mono text-[12px] leading-5" aria-label={`Diff of ${change.path}`}>
            {toHunks(lines).map((h, i) => (
              <div key={i}>
                <div className="px-3 text-white/56">{h.header}</div>
                {h.lines.map((l, j) => (
                  <div key={j} className={`whitespace-pre px-3 ${l.type === 'add' ? 'bg-emerald-500/15 text-emerald-200' : l.type === 'del' ? 'bg-red-500/15 text-red-200' : 'text-white/72'}`}>
                    {l.type === 'add' ? '+' : l.type === 'del' ? '-' : ' '}{l.text}
                  </div>
                ))}
              </div>
            ))}
          </pre>
        )}
      </details>
    </li>
  );
}
