import Anthropic from '@anthropic-ai/sdk';
import { DELEGATE_TOOL, FILE_TOOLS, type FileToolContext, runFileTool, ToolError } from './tools';
import type { AgentDef } from './types';

type BetaMessageParam = Anthropic.Beta.BetaMessageParam;
type BetaMessage = Anthropic.Beta.BetaMessage;
type BetaToolUnion = Anthropic.Beta.BetaToolUnion;
type BetaToolResultBlockParam = Anthropic.Beta.BetaToolResultBlockParam;
type StreamParams = Anthropic.Beta.Messages.MessageCreateParamsStreaming;

export const DEFAULT_MODEL = 'claude-opus-5-5';
export const FALLBACK_BETA = 'server-side-fallback-2026-07-01';

/** Request body we send (everything but `stream`, which the SDK's stream() helper sets). */
export type ModelRequest = Omit<StreamParams, 'stream'>;
/** One model call. Production: Anthropic streaming + finalMessage(); tests: a fake. */
export type ModelCall = (req: ModelRequest) => Promise<BetaMessage>;

export function anthropicModelCall(client: Anthropic = new Anthropic({ maxRetries: 4 })): ModelCall {
  return (req) => client.beta.messages.stream(req).finalMessage();
}

export interface Limits {
  maxTurns: number; // model calls per agent loop
  maxDelegations: number; // per run
  maxTokens: number; // input + output + cache tokens per run
  deadline: number; // epoch ms; stop starting new model calls after this
}

export const DEFAULT_LIMITS = (now = Date.now()): Limits => ({
  maxTurns: 30,
  maxDelegations: 8,
  maxTokens: Number(process.env.AGENTS_MAX_RUN_TOKENS) || 4_000_000,
  deadline: now + 13.5 * 60_000, // background functions get 15 min
});

export interface RunContext extends FileToolContext {
  callModel: ModelCall;
  model: string;
  agents: readonly AgentDef[];
  limits: Limits;
  usage: { tokens: number; delegations: number };
}

export class LimitError extends Error {}

const textOf = (m: BetaMessage) =>
  m.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
    .trim();

export function delegateTool(agents: readonly AgentDef[], leadId: string): Anthropic.Beta.BetaTool {
  const ids = agents.filter((a) => a.id !== leadId).map((a) => a.id);
  const schema = DELEGATE_TOOL.input_schema;
  const props = schema.properties as Record<string, Record<string, unknown>>;
  return {
    ...DELEGATE_TOOL,
    input_schema: { ...schema, properties: { ...props, agent_id: { ...props.agent_id, enum: ids } } },
  };
}

/** Copy of `messages` with a cache breakpoint on the last block, so the growing conversation is cached too. */
function withCacheBreakpoint(messages: BetaMessageParam[]): BetaMessageParam[] {
  const last = messages[messages.length - 1];
  if (!last || last.role !== 'user') return messages;
  const content = typeof last.content === 'string' ? [{ type: 'text' as const, text: last.content }] : [...last.content];
  const tail = content[content.length - 1];
  if (!tail || (tail.type !== 'text' && tail.type !== 'tool_result')) return messages;
  content[content.length - 1] = { ...tail, cache_control: { type: 'ephemeral' } };
  return [...messages.slice(0, -1), { role: 'user', content }];
}

function countUsage(m: BetaMessage): number {
  const u = m.usage;
  return (u.input_tokens ?? 0) + (u.output_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0);
}

/**
 * Runs one agent's tool loop until it ends its turn. Returns the agent's final text.
 * `lead` agents also get delegate_to_agent; delegated agents get file tools only.
 */
export async function runAgentLoop(agent: AgentDef, history: BetaMessageParam[], ctx: RunContext, lead: boolean): Promise<string> {
  const tools: BetaToolUnion[] = lead ? [...FILE_TOOLS, delegateTool(ctx.agents, agent.id)] : [...FILE_TOOLS];
  const messages = [...history];
  const texts: string[] = [];

  for (let turn = 0; turn < ctx.limits.maxTurns; turn++) {
    if (ctx.usage.tokens >= ctx.limits.maxTokens) throw new LimitError(`Token budget for this run (${ctx.limits.maxTokens.toLocaleString('en-US')}) used up`);
    if (Date.now() > ctx.limits.deadline) throw new LimitError('Time limit for this run (≈14 min) reached');

    const params: ModelRequest = {
      model: ctx.model,
      max_tokens: 32000,
      tools,
      system: [{ type: 'text', text: agent.system, cache_control: { type: 'ephemeral' } }],
      messages: withCacheBreakpoint(messages),
      output_config: { effort: lead ? 'high' : 'medium' },
      betas: [FALLBACK_BETA],
      fallbacks: 'default',
    };
    const res = await ctx.callModel(params);
    ctx.usage.tokens += countUsage(res);
    messages.push({ role: 'assistant', content: res.content });
    const text = textOf(res);

    switch (res.stop_reason) {
      case 'tool_use': {
        if (text) texts.push(text);
        const uses = res.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === 'tool_use');
        const results = await Promise.all(uses.map((u) => runTool(agent, u, ctx, lead)));
        messages.push({ role: 'user', content: results });
        continue;
      }
      case 'pause_turn':
        // Server paused a long turn: re-send the conversation (assistant content already appended) to continue.
        if (text) texts.push(text);
        continue;
      case 'refusal':
        ctx.emit({ agent: agent.name, kind: 'error', text: `${agent.name} declined the request` });
        return [text, `${agent.name} declined this request (the model refused). Try rephrasing it.`].filter(Boolean).join('\n\n');
      case 'max_tokens':
        ctx.emit({ agent: agent.name, kind: 'info', text: `${agent.name} hit the output limit` });
        return [text, `_(${agent.name}'s reply was cut off at the output limit.)_`].filter(Boolean).join('\n\n');
      default:
        // end_turn, stop_sequence, model_context_window_exceeded, …
        if (text) texts.push(text);
        return text || texts[texts.length - 1] || `${agent.name} finished without a text reply.`;
    }
  }
  ctx.emit({ agent: agent.name, kind: 'info', text: `${agent.name} stopped after ${ctx.limits.maxTurns} turns` });
  return [
    texts[texts.length - 1] ?? '',
    `_(${agent.name} stopped after ${ctx.limits.maxTurns} model turns — the per-agent limit. Staged changes are kept; ask to continue if needed.)_`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

async function runTool(agent: AgentDef, use: Anthropic.Beta.BetaToolUseBlock, ctx: RunContext, lead: boolean): Promise<BetaToolResultBlockParam> {
  try {
    const content = use.name === 'delegate_to_agent' && lead ? await delegate(agent, use.input, ctx) : await runFileTool(use.name, use.input, agent.name, ctx);
    return { type: 'tool_result', tool_use_id: use.id, content };
  } catch (e) {
    if (e instanceof LimitError || !(e instanceof Error)) throw e;
    const known = e instanceof ToolError;
    if (!known) console.error(`tool ${use.name} failed`, e);
    return { type: 'tool_result', tool_use_id: use.id, is_error: true, content: e.message };
  }
}

async function delegate(lead: AgentDef, input: unknown, ctx: RunContext): Promise<string> {
  const i = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  if (typeof i.agent_id !== 'string' || typeof i.task !== 'string' || !i.task.trim()) {
    throw new ToolError('"agent_id" and "task" are required strings');
  }
  const target = ctx.agents.find((a) => a.id === i.agent_id && a.id !== lead.id);
  if (!target) throw new ToolError(`Unknown agent_id "${i.agent_id}". Valid: ${ctx.agents.filter((a) => a.id !== lead.id).map((a) => a.id).join(', ')}`);
  if (ctx.usage.delegations >= ctx.limits.maxDelegations) {
    throw new ToolError(`Delegation limit reached (${ctx.limits.maxDelegations} per run). Finish with what you have or do it yourself.`);
  }
  ctx.usage.delegations++;
  const task = i.task.trim();
  ctx.emit({ agent: lead.name, kind: 'delegate', text: `${lead.name} → ${target.name}: ${task.slice(0, 140)}${task.length > 140 ? '…' : ''}` });
  const reply = await runAgentLoop(target, [{ role: 'user', content: task }], ctx, false);
  ctx.emit({ agent: target.name, kind: 'reply', text: `${target.name} replied` });
  return `${target.name} (${target.role}) replied:\n\n${reply}`;
}

/** Friendly text for an error thrown while running (typed SDK errors, no string matching). */
export function describeRunError(e: unknown): string {
  if (e instanceof LimitError) return `${e.message}. Staged changes are kept.`;
  if (e instanceof Anthropic.AuthenticationError) return 'The Claude API rejected ANTHROPIC_API_KEY (401). Check the Netlify environment variable.';
  if (e instanceof Anthropic.PermissionDeniedError) return 'The Claude API key has no access to this model (403). Check AGENTS_MODEL / your plan.';
  if (e instanceof Anthropic.RateLimitError) return 'The Claude API is rate limiting this key (429). Wait a minute and try again.';
  if (e instanceof Anthropic.BadRequestError) return `The Claude API rejected the request (400): ${e.message}`;
  if (e instanceof Anthropic.APIConnectionError) return 'Could not reach the Claude API (network error). Try again.';
  if (e instanceof Anthropic.APIError) return `Claude API error${e.status ? ` ${e.status}` : ''}: ${e.message}`;
  return e instanceof Error ? e.message : String(e);
}
