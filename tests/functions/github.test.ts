import { describe, expect, it } from 'vitest';
import { GitHub, GitHubError, gitBlobSha } from '../../netlify/functions/_lib/github';
import type { StagedChange } from '../../netlify/functions/_lib/types';

function mockFetch(routes: Record<string, (body: unknown) => unknown>) {
  const calls: { method: string; url: string; body: unknown; auth: string | null }[] = [];
  const f = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, url: url.replace('https://api.github.com', ''), body, auth: new Headers(init?.headers).get('authorization') });
    const key = `${method} ${url.replace('https://api.github.com', '')}`;
    const h = routes[key];
    if (!h) return new Response(JSON.stringify({ message: `no route ${key}` }), { status: 404 });
    const out = h(body);
    return out instanceof Response ? out : new Response(JSON.stringify(out), { status: 200 });
  }) as typeof fetch;
  return { f, calls };
}

const R = '/repos/o/r';
const change = (path: string, content: string | null, original: string | null): StagedChange => ({ path, content, original, summary: 's', by: 'Kai' });

describe('GitHub.commit', () => {
  const baseRoutes = (extra: Record<string, (b: unknown) => unknown> = {}) => ({
    [`GET ${R}/git/ref/heads/main`]: () => ({ object: { sha: 'base' } }),
    [`GET ${R}/git/commits/base`]: () => ({ tree: { sha: 'tree0' } }),
    [`GET ${R}/git/trees/tree0?recursive=1`]: () => ({
      tree: [
        { path: 'src/a.ts', type: 'blob', mode: '100644', sha: gitBlobSha('old') },
        { path: 'run.sh', type: 'blob', mode: '100755', sha: gitBlobSha('echo') },
      ],
    }),
    [`POST ${R}/git/blobs`]: (b: unknown) => ({ sha: `blob-${(b as { content: string }).content}` }),
    [`POST ${R}/git/trees`]: () => ({ sha: 'tree1' }),
    [`POST ${R}/git/commits`]: () => ({ sha: 'c1', html_url: 'https://github.com/o/r/commit/c1' }),
    [`PATCH ${R}/git/refs/heads/main`]: () => ({ object: { sha: 'c1' } }),
    ...extra,
  });

  it('runs ref → commit → tree → blobs → tree → commit → non-force ref update', async () => {
    const { f, calls } = mockFetch(baseRoutes());
    const gh = new GitHub({ token: 'tok', repo: 'o/r', branch: 'main', fetch: f });
    const res = await gh.commit([change('src/a.ts', 'new', 'old'), change('docs/n.md', '# n', null), change('run.sh', null, 'echo')], 'msg');
    expect(res).toEqual({ sha: 'c1', url: 'https://github.com/o/r/commit/c1' });
    expect(calls.map((c) => `${c.method} ${c.url}`)).toEqual([
      `GET ${R}/git/ref/heads/main`,
      `GET ${R}/git/commits/base`,
      `GET ${R}/git/trees/tree0?recursive=1`,
      `POST ${R}/git/blobs`,
      `POST ${R}/git/blobs`,
      `POST ${R}/git/trees`,
      `POST ${R}/git/commits`,
      `PATCH ${R}/git/refs/heads/main`,
    ]);
    expect(calls.every((c) => c.auth === 'Bearer tok')).toBe(true);
    expect(calls[5]!.body).toEqual({
      base_tree: 'tree0',
      tree: [
        { path: 'src/a.ts', mode: '100644', type: 'blob', sha: 'blob-new' },
        { path: 'docs/n.md', mode: '100644', type: 'blob', sha: 'blob-# n' },
        { path: 'run.sh', mode: '100755', type: 'blob', sha: null },
      ],
    });
    expect(calls[6]!.body).toEqual({ message: 'msg', tree: 'tree1', parents: ['base'] });
    expect(calls[7]!.body).toEqual({ sha: 'c1', force: false });
  });

  it('refuses with 409 when a file changed on the branch after it was read', async () => {
    const { f, calls } = mockFetch(baseRoutes());
    const gh = new GitHub({ token: 't', repo: 'o/r', branch: 'main', fetch: f });
    const err = await gh.commit([change('src/a.ts', 'new', 'something else')], 'm').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(GitHubError);
    expect((err as GitHubError).status).toBe(409);
    expect(calls.some((c) => c.method === 'POST')).toBe(false);
  });

  it('surfaces a non-fast-forward ref update as an error', async () => {
    const { f } = mockFetch(baseRoutes({ [`PATCH ${R}/git/refs/heads/main`]: () => new Response(JSON.stringify({ message: 'Update is not a fast forward' }), { status: 422 }) }));
    const gh = new GitHub({ token: 't', repo: 'o/r', branch: 'main', fetch: f });
    await expect(gh.commit([change('src/a.ts', 'new', 'old')], 'm')).rejects.toMatchObject({ status: 422 });
  });

  it('gitBlobSha matches git hash-object', () => {
    expect(gitBlobSha('hello\n')).toBe('ce013625030ba8dba906f756967f9e9ca394464a');
  });
});
