import type Anthropic from '@anthropic-ai/sdk';
import type { GitHub } from './github';
import { DEFAULT_LIMITS, DEFAULT_MODEL, describeRunError, type Limits, type ModelCall, type RunContext, runAgentLoop } from './runner';
import { RunRecorder, type RunStore } from './store';
import type { AgentDef, ChatMessage, RunRecord } from './types';

export const MAX_HISTORY = 40;
export const MAX_HISTORY_CHARS = 200_000;

/** Validates the browser's chat history: alternating user/assistant strings, ending with a user turn. */
export function parseHistory(raw: unknown): ChatMessage[] | string {
  if (!Array.isArray(raw) || raw.length === 0) return 'messages must be a non-empty array';
  const msgs: ChatMessage[] = [];
  for (const m of raw) {
    if (typeof m !== 'object' || m === null) return 'each message must be an object';
    const { role, content } = m as Record<string, unknown>;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return 'each message needs role user|assistant and string content';
    if (!content.trim()) continue;
    const prev = msgs[msgs.length - 1];
    if (prev?.role === role) prev.content += `\n\n${content}`;
    else msgs.push({ role, content });
  }
  let trimmed = msgs.slice(-MAX_HISTORY);
  while (trimmed.length && trimmed[0]!.role !== 'user') trimmed = trimmed.slice(1);
  while (trimmed.length > 1 && trimmed.reduce((n, m) => n + m.content.length, 0) > MAX_HISTORY_CHARS) trimmed = trimmed.slice(2);
  if (!trimmed.length || trimmed[trimmed.length - 1]!.role !== 'user') return 'the last message must be from the user';
  return trimmed;
}

export const newRunRecord = (runId: string, agentId: string, now = Date.now()): RunRecord => ({
  runId,
  agentId,
  status: 'running',
  events: [],
  changes: {},
  startedAt: now,
});

export interface RunDeps {
  store: RunStore;
  github: Pick<GitHub, 'tree' | 'listDir' | 'readFile'>;
  callModel: ModelCall;
  agents: readonly AgentDef[];
  leadId: string;
  model?: string;
  limits?: Limits;
  writeIntervalMs?: number;
}

/** Runs one chat turn for `agentId` and keeps the run record in the store up to date. */
export async function executeRun(runId: string, agentId: string, history: ChatMessage[], deps: RunDeps): Promise<RunRecord> {
  const record = (await deps.store.get(runId)) ?? newRunRecord(runId, agentId);
  const rec = new RunRecorder(record, deps.store, deps.writeIntervalMs ?? 1000);
  const agent = deps.agents.find((a) => a.id === agentId);
  try {
    if (!agent) throw new Error(`Unknown agent ${agentId}`);
    const ctx: RunContext = {
      github: deps.github,
      changes: record.changes,
      emit: (e) => {
        record.events.push({ t: Date.now(), ...e });
        rec.touch();
      },
      callModel: deps.callModel,
      model: deps.model ?? (process.env.AGENTS_MODEL || DEFAULT_MODEL),
      agents: deps.agents,
      limits: deps.limits ?? DEFAULT_LIMITS(),
      usage: { tokens: 0, delegations: 0 },
    };
    const messages: Anthropic.Beta.BetaMessageParam[] = history.map((m) => ({ role: m.role, content: m.content }));
    const reply = await runAgentLoop(agent, messages, ctx, agent.id === deps.leadId);
    record.events.push({ t: Date.now(), agent: agent.name, kind: 'reply', text: `${agent.name} replied` });
    record.reply = reply;
    record.status = 'done';
  } catch (e) {
    console.error('agent run failed', e);
    record.status = 'error';
    record.error = describeRunError(e);
    record.events.push({ t: Date.now(), agent: agent?.name ?? agentId, kind: 'error', text: record.error });
  }
  record.finishedAt = Date.now();
  await rec.flush();
  return record;
}

export const COMMIT_TRAILER = 'Committed from the Blackjack21 agents console';

export function commitMessage(message: unknown, record: RunRecord): string {
  const base =
    typeof message === 'string' && message.trim()
      ? message.trim()
      : Object.values(record.changes).map((c) => `${c.path}: ${c.summary}`).join('\n') || 'Agent changes';
  return `${base.slice(0, 5000)}\n\n${COMMIT_TRAILER}`;
}
