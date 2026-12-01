// Browser copy of the agents console API types (mirror of netlify/functions/_lib/types.ts —
// the browser bundle must never import functions code).

export interface AgentInfo {
  id: string;
  name: string;
  role: string;
  description: string;
  color: string;
}

export interface RunEvent {
  t: number;
  agent: string;
  kind: 'delegate' | 'read' | 'list' | 'search' | 'change' | 'reply' | 'info' | 'error';
  text: string;
}

export interface StagedChange {
  path: string;
  content: string | null;
  original: string | null;
  summary: string;
  by: string;
}

export interface RunRecord {
  runId: string;
  agentId: string;
  status: 'running' | 'done' | 'error' | 'committed';
  events: RunEvent[];
  changes: Record<string, StagedChange>;
  startedAt: number;
  finishedAt?: number;
  reply?: string;
  error?: string;
  commit?: { sha: string; url: string; message: string };
}

export interface ChatEntry {
  role: 'user' | 'assistant' | 'error';
  content: string;
  runId?: string;
}
