// Shared types for the agents console functions. The browser keeps its own copy in
// src/ui/agents/types.ts (functions code must never be imported by the browser bundle).

export interface AgentDef {
  id: string;
  name: string;
  role: string;
  description: string;
  color: string;
  skills: string[];
  system: string;
}

export type RunStatus = 'running' | 'done' | 'error' | 'committed';

export interface RunEvent {
  /** ms since epoch */
  t: number;
  /** persona name of the agent that caused the event (e.g. "Kai") */
  agent: string;
  kind: 'delegate' | 'read' | 'list' | 'search' | 'change' | 'reply' | 'info' | 'error';
  text: string;
}

export interface StagedChange {
  path: string;
  /** new file content; null = delete */
  content: string | null;
  /** content on the branch when first staged; null = file did not exist */
  original: string | null;
  summary: string;
  /** persona name of the agent that proposed it */
  by: string;
}

export interface RunRecord {
  runId: string;
  agentId: string;
  status: RunStatus;
  events: RunEvent[];
  changes: Record<string, StagedChange>;
  startedAt: number;
  finishedAt?: number;
  reply?: string;
  error?: string;
  commit?: { sha: string; url: string; message: string };
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
