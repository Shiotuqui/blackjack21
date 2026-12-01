import { describe, expect, it, vi } from 'vitest';
import { GitHub } from '../../netlify/functions/_lib/github';
import { commitHandler, type HandlerDeps, rosterHandler, runHandler, runStatusHandler, WORKER_PATH } from '../../netlify/functions/_lib/handlers';
import { COMMIT_TRAILER, newRunRecord } from '../../netlify/functions/_lib/run';
import { memoryRunStore } from '../../netlify/functions/_lib/store';
import { TEAM } from './fakes';

const ID = '11111111-1111-4111-8111-111111111111';
const ENV = { AGENTS_PASSWORD: 'pw', ANTHROPIC_API_KEY: 'k', GITHUB_TOKEN: 'g' };

function deps(over: Partial<HandlerDeps> = {}) {
  const store = memoryRunStore();
  const fetchMock = vi.fn(async () => new Response(null, { status: 202 }));
  const d: HandlerDeps = {
    env: ENV,
    store: () => store,
    agents: TEAM,
    github: (o) => new GitHub(o),
    fetch: fetchMock as unknown as typeof fetch,
    uuid: () => ID,
    ...over,
  };
  return { d, store, fetchMock };
}
const req = (path: string, init: RequestInit & { key?: string } = {}) =>
  new Request(`https://site.netlify.app${path}`, { ...init, headers: { 'content-type': 'application/json', ...(init.key ? { 'x-agents-key': init.key } : {}) } });

describe('auth', () => {
  it('503 when AGENTS_PASSWORD is unset', async () => {
    const { d } = deps({ env: {} });
    const res = await rosterHandler(req('/api/agents/roster', { key: 'pw' }), d);
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'Agents console not configured' });
  });
  it('401 without or with a wrong key, on every endpoint', async () => {
    const { d } = deps();
    for (const [h, path, method] of [[rosterHandler, '/api/agents/roster', 'GET'], [runHandler, '/api/agents/run', 'POST'], [runStatusHandler, `/api/agents/run-status?runId=${ID}`, 'GET'], [commitHandler, '/api/agents/commit', 'POST']] as const) {
      expect((await h(req(path, { method, body: method === 'POST' ? '{}' : undefined }), d)).status).toBe(401);
      expect((await h(req(path, { method, key: 'nope', body: method === 'POST' ? '{}' : undefined }), d)).status).toBe(401);
    }
  });
  it('roster omits system prompts', async () => {
    const { d } = deps();
    const body = (await (await rosterHandler(req('/api/agents/roster', { key: 'pw' }), d)).json()) as object[];
    expect(body).toHaveLength(3);
    expect(body[0]).toEqual({ id: 'orchestrator', name: 'Ace', role: 'Ace role', description: 'Ace, the Ace role.', color: 'blue' });
  });
});

describe('run + status', () => {
  it('creates the record and triggers the background worker with the key', async () => {
    const { d, store, fetchMock } = deps();
    const res = await runHandler(req('/api/agents/run', { method: 'POST', key: 'pw', body: JSON.stringify({ agentId: 'orchestrator', messages: [{ role: 'user', content: 'hi' }] }) }), d);
    expect(res.status).toBe(202);
    expect(await res.json()).toEqual({ runId: ID });
    expect(store.data.get(ID)).toMatchObject({ status: 'running', events: [], changes: {} });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [URL, RequestInit];
    expect(String(url)).toBe(`https://site.netlify.app${WORKER_PATH}`);
    expect(new Headers(init.headers).get('x-agents-key')).toBe('pw');
    expect(JSON.parse(String(init.body))).toEqual({ runId: ID, agentId: 'orchestrator', messages: [{ role: 'user', content: 'hi' }] });

    const st = await runStatusHandler(req(`/api/agents/run-status?runId=${ID}`, { key: 'pw' }), d);
    expect(await st.json()).toMatchObject({ runId: ID, status: 'running' });
  });
  it('503 when ANTHROPIC_API_KEY or GITHUB_TOKEN is missing; 400 on bad input', async () => {
    const { d } = deps({ env: { AGENTS_PASSWORD: 'pw' } });
    const body = JSON.stringify({ agentId: 'orchestrator', messages: [{ role: 'user', content: 'hi' }] });
    expect((await runHandler(req('/api/agents/run', { method: 'POST', key: 'pw', body }), d)).status).toBe(503);
    const ok = deps().d;
    expect((await runHandler(req('/api/agents/run', { method: 'POST', key: 'pw', body: JSON.stringify({ agentId: 'x', messages: [] }) }), ok)).status).toBe(400);
    expect((await runStatusHandler(req('/api/agents/run-status?runId=../x', { key: 'pw' }), ok)).status).toBe(400);
  });
});

describe('commit', () => {
  it('refuses without changes and commits with the trailer', async () => {
    const commit = vi.fn(async () => ({ sha: 'abc1234', url: 'https://github.com/o/r/commit/abc1234' }));
    const { d, store } = deps({ github: (o) => Object.assign(new GitHub(o), { commit }) });
    const rec = { ...newRunRecord(ID, 'orchestrator'), status: 'done' as const };
    await store.set(rec);
    const post = (body: object) => commitHandler(req('/api/agents/commit', { method: 'POST', key: 'pw', body: JSON.stringify(body) }), d);
    expect((await post({ runId: ID })).status).toBe(400);

    rec.changes['src/a.ts'] = { path: 'src/a.ts', content: 'x', original: 'y', summary: 'Tweak a', by: 'Kai' };
    await store.set(rec);
    const res = await post({ runId: ID, message: 'Tweak a' });
    expect(await res.json()).toEqual({ sha: 'abc1234', url: 'https://github.com/o/r/commit/abc1234' });
    expect(commit).toHaveBeenCalledWith([rec.changes['src/a.ts']], `Tweak a\n\n${COMMIT_TRAILER}`);
    expect(store.data.get(ID)!.status).toBe('committed');
    expect((await post({ runId: ID })).status).toBe(409);
  });
  it('rejects unsafe staged paths', async () => {
    const { d, store } = deps();
    const rec = { ...newRunRecord(ID, 'orchestrator'), status: 'done' as const };
    rec.changes['.env'] = { path: '.env', content: 'SECRET=1', original: null, summary: 's', by: 'Kai' };
    await store.set(rec);
    const res = await commitHandler(req('/api/agents/commit', { method: 'POST', key: 'pw', body: JSON.stringify({ runId: ID }) }), d);
    expect(res.status).toBe(400);
  });
});
