import Anthropic from '@anthropic-ai/sdk';
import { describe, expect, it } from 'vitest';
import { describeRunError, DEFAULT_LIMITS, FALLBACK_BETA, LimitError, runAgentLoop, type RunContext } from '../../netlify/functions/_lib/runner';
import { executeRun, newRunRecord, parseHistory } from '../../netlify/functions/_lib/run';
import { memoryRunStore } from '../../netlify/functions/_lib/store';
import type { RunEvent, StagedChange } from '../../netlify/functions/_lib/types';
import { fakeGitHub, fakeModel, msg, systemOf, TEAM, text, toolUse } from './fakes';

function ctxWith(call: RunContext['callModel'], files: Record<string, string> = { 'src/App.tsx': 'old' }) {
  const events: RunEvent[] = [];
  const changes: Record<string, StagedChange> = {};
  const ctx: RunContext = {
    github: fakeGitHub(files),
    changes,
    emit: (e) => events.push({ t: 0, ...e }),
    callModel: call,
    model: 'claude-opus-5-5',
    agents: TEAM,
    limits: DEFAULT_LIMITS(),
    usage: { tokens: 0, delegations: 0 },
  };
  return { ctx, events, changes };
}
const ace = TEAM[0]!;
const kai = TEAM[1]!;

describe('runAgentLoop', () => {
  it('tool_use → tool_result → end_turn, with the required request shape', async () => {
    const m = fakeModel((_req, i) =>
      i === 0 ? msg([text('Reading.'), toolUse('t1', 'read_file', { path: 'src/App.tsx' })], 'tool_use') : msg([text('Done.')], 'end_turn'),
    );
    const { ctx, events } = ctxWith(m.call);
    const reply = await runAgentLoop(kai, [{ role: 'user', content: 'look' }], ctx, false);
    expect(reply).toBe('Done.');
    expect(m.calls).toHaveLength(2);
    const [first, second] = m.calls;
    expect(first).toMatchObject({ model: 'claude-opus-5-5', max_tokens: 32000, betas: [FALLBACK_BETA], fallbacks: 'default', output_config: { effort: 'medium' } });
    expect(first).not.toHaveProperty('thinking');
    expect(first).not.toHaveProperty('tool_choice');
    expect(first!.system).toEqual([{ type: 'text', text: 'SYSTEM:game-developer', cache_control: { type: 'ephemeral' } }]);
    expect(first!.tools!.map((t) => ('name' in t ? t.name : ''))).not.toContain('delegate_to_agent');
    // assistant content echoed unchanged, then one user message with the tool result
    expect(second!.messages[1]).toEqual({ role: 'assistant', content: [text('Reading.'), toolUse('t1', 'read_file', { path: 'src/App.tsx' })] });
    const results = second!.messages[2]!.content as Anthropic.Beta.BetaToolResultBlockParam[];
    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({ type: 'tool_result', tool_use_id: 't1', content: 'old' });
    expect(events.map((e) => e.text)).toContain('Kai read src/App.tsx');
  });

  it('returns all parallel tool results in ONE user message, errors flagged', async () => {
    const m = fakeModel((_req, i) =>
      i === 0
        ? msg([toolUse('a', 'read_file', { path: 'src/App.tsx' }), toolUse('b', 'read_file', { path: '../etc/passwd' }), toolUse('c', 'list_files', { path: '' })], 'tool_use')
        : msg([text('ok')], 'end_turn'),
    );
    const { ctx } = ctxWith(m.call);
    await runAgentLoop(kai, [{ role: 'user', content: 'x' }], ctx, false);
    const last = m.calls[1]!.messages;
    expect(last).toHaveLength(3);
    const results = last[2]!.content as Anthropic.Beta.BetaToolResultBlockParam[];
    expect(results.map((r) => r.tool_use_id)).toEqual(['a', 'b', 'c']);
    expect(results[0]!.is_error).toBeUndefined();
    expect(results[1]!.is_error).toBe(true);
    expect(results[2]!.content).toBe('src/');
  });

  it('Ace delegates (in parallel) to nested loops that share staged changes', async () => {
    const m = fakeModel((req, i) => {
      const sys = systemOf(req);
      if (sys === 'SYSTEM:orchestrator') {
        if (req.messages.length === 1)
          return msg([toolUse('d1', 'delegate_to_agent', { agent_id: 'game-developer', task: 'Change App' }), toolUse('d2', 'delegate_to_agent', { agent_id: 'ui-designer', task: 'Review' })], 'tool_use');
        return msg([text('Team finished.')], 'end_turn');
      }
      if (sys === 'SYSTEM:game-developer' && req.messages.length === 1)
        return msg([toolUse(`p${i}`, 'propose_file_change', { path: 'src/App.tsx', content: 'new', summary: 'Update app' })], 'tool_use');
      return msg([text(sys === 'SYSTEM:ui-designer' ? 'Looks good.' : 'Changed it.')], 'end_turn');
    });
    const { ctx, events, changes } = ctxWith(m.call);
    const reply = await runAgentLoop(ace, [{ role: 'user', content: 'do it' }], ctx, true);
    expect(reply).toBe('Team finished.');
    expect(m.calls[0]!.tools!.map((t) => ('name' in t ? t.name : ''))).toContain('delegate_to_agent');
    expect(m.calls[0]!.output_config).toEqual({ effort: 'high' });
    expect(changes['src/App.tsx']).toMatchObject({ content: 'new', original: 'old', by: 'Kai', summary: 'Update app' });
    const aceFinal = m.calls[m.calls.length - 1]!;
    const results = aceFinal.messages[2]!.content as Anthropic.Beta.BetaToolResultBlockParam[];
    expect(results).toHaveLength(2);
    expect(String(results[0]!.content)).toMatch(/^Kai \(Kai role\) replied:\n\nChanged it\./);
    expect(String(results[1]!.content)).toMatch(/^Iris/);
    const texts = events.map((e) => e.text);
    expect(texts).toContain('Ace → Kai: Change App');
    expect(texts).toContain('Kai proposed change to src/App.tsx');
    expect(texts).toContain('Kai replied');
    expect(ctx.usage.delegations).toBe(2);
  });

  it('enforces the delegation limit', async () => {
    const m = fakeModel((req) =>
      systemOf(req) === 'SYSTEM:orchestrator' && req.messages.length === 1
        ? msg([toolUse('d1', 'delegate_to_agent', { agent_id: 'game-developer', task: 't' })], 'tool_use')
        : msg([text('ok')], 'end_turn'),
    );
    const { ctx } = ctxWith(m.call);
    ctx.limits.maxDelegations = 0;
    await runAgentLoop(ace, [{ role: 'user', content: 'x' }], ctx, true);
    const r = (m.calls[1]!.messages[2]!.content as Anthropic.Beta.BetaToolResultBlockParam[])[0]!;
    expect(r.is_error).toBe(true);
    expect(String(r.content)).toMatch(/Delegation limit/);
  });

  it('a delegated agent cannot delegate', async () => {
    const m = fakeModel((_r, i) => (i === 0 ? msg([toolUse('x', 'delegate_to_agent', { agent_id: 'ui-designer', task: 't' })], 'tool_use') : msg([text('ok')], 'end_turn')));
    const { ctx } = ctxWith(m.call);
    await runAgentLoop(kai, [{ role: 'user', content: 'x' }], ctx, false);
    expect((m.calls[1]!.messages[2]!.content as Anthropic.Beta.BetaToolResultBlockParam[])[0]!.is_error).toBe(true);
  });

  it('reports a refusal instead of running tools', async () => {
    const m = fakeModel(() => msg([], 'refusal'));
    const { ctx, events } = ctxWith(m.call);
    const reply = await runAgentLoop(kai, [{ role: 'user', content: 'x' }], ctx, false);
    expect(reply).toMatch(/declined this request/);
    expect(events.some((e) => e.kind === 'error')).toBe(true);
    expect(m.calls).toHaveLength(1);
  });

  it('continues after pause_turn by re-sending the conversation', async () => {
    const m = fakeModel((_r, i) => (i === 0 ? msg([text('part')], 'pause_turn') : msg([text('whole')], 'end_turn')));
    const { ctx } = ctxWith(m.call);
    expect(await runAgentLoop(kai, [{ role: 'user', content: 'x' }], ctx, false)).toBe('whole');
    expect(m.calls[1]!.messages.at(-1)).toEqual({ role: 'assistant', content: [text('part')] });
  });

  it('notes max_tokens truncation', async () => {
    const m = fakeModel(() => msg([text('long…')], 'max_tokens'));
    const { ctx } = ctxWith(m.call);
    expect(await runAgentLoop(kai, [{ role: 'user', content: 'x' }], ctx, false)).toMatch(/cut off/);
  });

  it('stops at the max-turn limit with a clear message', async () => {
    const m = fakeModel((_r, i) => msg([toolUse(`t${i}`, 'list_files', { path: '' })], 'tool_use'));
    const { ctx } = ctxWith(m.call);
    ctx.limits.maxTurns = 3;
    const reply = await runAgentLoop(kai, [{ role: 'user', content: 'x' }], ctx, false);
    expect(m.calls).toHaveLength(3);
    expect(reply).toMatch(/stopped after 3 model turns/);
  });

  it('throws LimitError on the token budget', async () => {
    const m = fakeModel(() => msg([toolUse('t', 'list_files', { path: '' })], 'tool_use'));
    const { ctx } = ctxWith(m.call);
    ctx.limits.maxTokens = 200;
    await expect(runAgentLoop(kai, [{ role: 'user', content: 'x' }], ctx, false)).rejects.toBeInstanceOf(LimitError);
  });

  it('puts one moving cache breakpoint on the last user block', async () => {
    const m = fakeModel((_r, i) => (i === 0 ? msg([toolUse('t', 'list_files', { path: '' })], 'tool_use') : msg([text('ok')], 'end_turn')));
    const { ctx } = ctxWith(m.call);
    await runAgentLoop(kai, [{ role: 'user', content: 'hi' }], ctx, false);
    const second = m.calls[1]!.messages;
    expect(JSON.stringify(second[0])).not.toContain('cache_control');
    expect(JSON.stringify(second[2])).toContain('cache_control');
  });
});

describe('executeRun', () => {
  it('writes done + reply + changes to the store', async () => {
    const store = memoryRunStore();
    const id = '00000000-0000-4000-8000-000000000001';
    await store.set(newRunRecord(id, 'game-developer'));
    const m = fakeModel((_r, i) =>
      i === 0 ? msg([toolUse('p', 'propose_file_change', { path: 'docs/x.md', content: '# x', summary: 'Add x' })], 'tool_use') : msg([text('Added docs/x.md')], 'end_turn'),
    );
    const rec = await executeRun(id, 'game-developer', [{ role: 'user', content: 'add' }], {
      store, github: fakeGitHub({}), callModel: m.call, agents: TEAM, leadId: 'orchestrator', model: 'm', writeIntervalMs: 0,
    });
    expect(rec.status).toBe('done');
    const saved = await store.get(id);
    expect(saved).toMatchObject({ status: 'done', reply: 'Added docs/x.md' });
    expect(saved!.changes['docs/x.md']).toMatchObject({ original: null, content: '# x' });
    expect(saved!.finishedAt).toBeTypeOf('number');
  });

  it('records typed API errors as status error', async () => {
    const store = memoryRunStore();
    const id = '00000000-0000-4000-8000-000000000002';
    const call = async () => {
      throw new Anthropic.RateLimitError(429, { type: 'error', error: { type: 'rate_limit_error', message: 'slow down' } }, 'slow down', new Headers());
    };
    const rec = await executeRun(id, 'game-developer', [{ role: 'user', content: 'x' }], {
      store, github: fakeGitHub({}), callModel: call, agents: TEAM, leadId: 'orchestrator', writeIntervalMs: 0,
    });
    expect(rec.status).toBe('error');
    expect(rec.error).toMatch(/rate limiting/);
    expect(describeRunError(new LimitError('Token budget'))).toMatch(/Staged changes are kept/);
  });
});

describe('parseHistory', () => {
  it('validates and normalizes', () => {
    expect(parseHistory([])).toBeTypeOf('string');
    expect(parseHistory([{ role: 'assistant', content: 'hi' }])).toBeTypeOf('string');
    expect(parseHistory([{ role: 'system', content: 'x' }])).toBeTypeOf('string');
    expect(parseHistory([{ role: 'assistant', content: 'a' }, { role: 'user', content: 'b' }, { role: 'user', content: 'c' }])).toEqual([{ role: 'user', content: 'b\n\nc' }]);
  });
});
