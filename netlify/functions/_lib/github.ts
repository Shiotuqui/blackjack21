import { createHash } from 'node:crypto';
import type { StagedChange } from './types';

export class GitHubError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export interface TreeEntry {
  path: string;
  type: 'blob' | 'tree' | 'commit';
  mode: string;
  sha: string;
  size?: number;
}

export interface GitHubOptions {
  token: string;
  repo: string; // "owner/name"
  branch: string;
  fetch?: typeof fetch;
}

export const githubOptionsFromEnv = (env: Record<string, string | undefined> = process.env): GitHubOptions => ({
  token: env.GITHUB_TOKEN ?? '',
  repo: env.GITHUB_REPO || 'Shiotuqui/blackjack21',
  branch: env.GITHUB_BRANCH || 'main',
});

const API = 'https://api.github.com';
const encodePath = (p: string) => p.split('/').map(encodeURIComponent).join('/');

/** Git blob id of a UTF-8 text, as GitHub computes it. */
export const gitBlobSha = (text: string): string => {
  const buf = Buffer.from(text, 'utf8');
  return createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');
};

export class GitHub {
  private treePromise: Promise<TreeEntry[]> | null = null;
  private readonly f: typeof fetch;

  constructor(readonly opts: GitHubOptions) {
    this.f = opts.fetch ?? fetch;
  }

  private async request<T>(method: string, path: string, body?: unknown, accept = 'application/vnd.github+json'): Promise<T> {
    const res = await this.f(`${API}${path}`, {
      method,
      headers: {
        accept,
        authorization: `Bearer ${this.opts.token}`,
        'x-github-api-version': '2022-11-28',
        'user-agent': 'blackjack21-agents-console',
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) {
      let msg = res.statusText;
      try {
        msg = ((await res.json()) as { message?: string }).message ?? msg;
      } catch {
        /* keep statusText */
      }
      throw new GitHubError(res.status, `GitHub ${method} ${path.split('?')[0]} → ${res.status}: ${msg}`);
    }
    return (accept.includes('raw') ? await res.text() : await res.json()) as T;
  }

  private get repoPath() {
    return `/repos/${this.opts.repo}`;
  }

  /** Whole branch tree (recursive), fetched once per instance. */
  tree(): Promise<TreeEntry[]> {
    this.treePromise ??= this.request<{ tree: TreeEntry[]; truncated: boolean }>(
      'GET',
      `${this.repoPath}/git/trees/${encodeURIComponent(this.opts.branch)}?recursive=1`,
    ).then((r) => r.tree);
    this.treePromise.catch(() => (this.treePromise = null));
    return this.treePromise;
  }

  /** Direct children of a directory ("" = repo root). */
  async listDir(dir: string): Promise<{ name: string; type: 'file' | 'dir' }[]> {
    const entries = await this.tree();
    const prefix = dir ? `${dir}/` : '';
    if (dir && !entries.some((e) => e.path === dir && e.type === 'tree')) throw new GitHubError(404, `No directory ${dir}`);
    return entries
      .filter((e) => e.path.startsWith(prefix) && !e.path.slice(prefix.length).includes('/') && e.path !== dir)
      .map((e) => ({ name: e.path.slice(prefix.length), type: e.type === 'tree' ? ('dir' as const) : ('file' as const) }));
  }

  /** File text on the branch, or null when it doesn't exist. */
  async readFile(path: string): Promise<string | null> {
    try {
      return await this.request<string>(
        'GET',
        `${this.repoPath}/contents/${encodePath(path)}?ref=${encodeURIComponent(this.opts.branch)}`,
        undefined,
        'application/vnd.github.raw+json',
      );
    } catch (e) {
      if (e instanceof GitHubError && e.status === 404) return null;
      throw e;
    }
  }

  /**
   * Commits staged changes on top of the branch head with the Git Data API:
   * ref → commit → (recursive base tree for conflict check) → blobs → tree → commit → update ref (non-force).
   * Throws GitHubError(409) if a file changed on the branch since the agent read it.
   */
  async commit(changes: StagedChange[], message: string): Promise<{ sha: string; url: string }> {
    const r = this.repoPath;
    const ref = await this.request<{ object: { sha: string } }>('GET', `${r}/git/ref/heads/${encodeURIComponent(this.opts.branch)}`);
    const baseSha = ref.object.sha;
    const base = await this.request<{ tree: { sha: string } }>('GET', `${r}/git/commits/${baseSha}`);
    const baseTree = await this.request<{ tree: TreeEntry[] }>('GET', `${r}/git/trees/${base.tree.sha}?recursive=1`);
    const byPath = new Map(baseTree.tree.map((e) => [e.path, e]));

    const stale = changes.filter((c) => {
      const cur = byPath.get(c.path);
      if (c.original === null) return cur !== undefined;
      return !cur || cur.sha !== gitBlobSha(c.original);
    });
    if (stale.length) {
      throw new GitHubError(409, `These files changed on ${this.opts.branch} after the agent read them: ${stale.map((c) => c.path).join(', ')}. Ask the agent again.`);
    }

    const entries: { path: string; mode: string; type: 'blob'; sha: string | null }[] = [];
    for (const c of changes) {
      const mode = byPath.get(c.path)?.mode ?? '100644';
      if (c.content === null) {
        entries.push({ path: c.path, mode, type: 'blob', sha: null });
      } else {
        const blob = await this.request<{ sha: string }>('POST', `${r}/git/blobs`, { content: c.content, encoding: 'utf-8' });
        entries.push({ path: c.path, mode, type: 'blob', sha: blob.sha });
      }
    }
    const tree = await this.request<{ sha: string }>('POST', `${r}/git/trees`, { base_tree: base.tree.sha, tree: entries });
    const commit = await this.request<{ sha: string; html_url: string }>('POST', `${r}/git/commits`, {
      message,
      tree: tree.sha,
      parents: [baseSha],
    });
    await this.request('PATCH', `${r}/git/refs/heads/${encodeURIComponent(this.opts.branch)}`, { sha: commit.sha, force: false });
    return { sha: commit.sha, url: commit.html_url || `https://github.com/${this.opts.repo}/commit/${commit.sha}` };
  }
}
