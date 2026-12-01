import { CloudOff, Cloud, RefreshCw } from 'lucide-react';

export function OfflineNotice({ kind, onRetry, retrying }: { kind: 'api' | 'local'; onRetry: () => void; retrying: boolean }) {
  if (kind === 'api')
    return (
      <span className="inline-flex items-center gap-1 text-xs text-white/72" title="Cards from deckofcardsapi.com">
        <Cloud className="size-3.5" aria-hidden /> Online shoe
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 py-0.5 pl-2 pr-1 text-xs" role="status">
      <CloudOff className="size-3.5 text-accent" aria-hidden /> Offline shoe
      <button type="button" onClick={onRetry} disabled={retrying} className="inline-flex h-7 items-center gap-1 rounded-full px-2 hover:bg-white/10 disabled:opacity-50">
        <RefreshCw className={`size-3 ${retrying ? 'animate-spin' : ''}`} aria-hidden /> Retry online
      </button>
    </span>
  );
}
