import { describe, expect, it } from 'vitest';
import { validatePath } from '../../netlify/functions/_lib/paths';
import { runFileTool, ToolError, type FileToolContext } from '../../netlify/functions/_lib/tools';
import type { StagedChange } from '../../netlify/functions/_lib/types';
import { fakeGitHub } from './fakes';

describe('validatePath', () => {
  it.each(['../x', 'a/../b', '/etc/passwd', 'C:/x', 'a\\b', '.git/config', 'x/.git/HEAD', 'node_modules/a/b.js', 'pkg/node_modules/x',
    '.env', '.env.local', 'config/.env.production', '', 'a//b', './'])('rejects %j', (p) => {
    expect(() => validatePath(p)).toThrow();
  });
  it('accepts normal paths', () => {
    expect(validatePath('src/App.tsx')).toBe('src/App.tsx');
    expect(validatePath('./docs/x.md')).toBe('docs/x.md');
    expect(validatePath('.gitignore')).toBe('.gitignore');
    expect(validatePath('', { allowRoot: true })).toBe('');
  });
});

describe('file tools', () => {
  const setup = () => {
    const changes: Record<string, StagedChange> = {};
    const ctx: FileToolContext = { github: fakeGitHub({ 'src/a.ts': 'A', 'src/ui/B.tsx': 'B', 'README.md': 'R' }), changes, emit: () => {} };
    return { ctx, changes };
  };

  it('lists, reads, searches', async () => {
    const { ctx } = setup();
    expect(await runFileTool('list_files', { path: '' }, 'Kai', ctx)).toBe('README.md\nsrc/');
    expect(await runFileTool('list_files', { path: 'src' }, 'Kai', ctx)).toBe('a.ts\nui/');
    expect(await runFileTool('read_file', { path: 'src/a.ts' }, 'Kai', ctx)).toBe('A');
    expect(await runFileTool('search_code', { query: 'b.TSX' }, 'Kai', ctx)).toBe('src/ui/B.tsx');
    await expect(runFileTool('read_file', { path: 'nope.ts' }, 'Kai', ctx)).rejects.toBeInstanceOf(ToolError);
    await expect(runFileTool('read_file', {}, 'Kai', ctx)).rejects.toThrow(/"path" is required/);
  });

  it('stages changes, keeps the first original, reads staged content', async () => {
    const { ctx, changes } = setup();
    await runFileTool('propose_file_change', { path: 'src/a.ts', content: 'A2', summary: 's1' }, 'Kai', ctx);
    await runFileTool('propose_file_change', { path: 'src/a.ts', content: 'A3', summary: 's2' }, 'Iris', ctx);
    expect(changes['src/a.ts']).toEqual({ path: 'src/a.ts', content: 'A3', original: 'A', summary: 's2', by: 'Iris' });
    expect(await runFileTool('read_file', { path: 'src/a.ts' }, 'Kai', ctx)).toBe('A3');
    await runFileTool('propose_file_change', { path: 'src/new.ts', content: 'N', summary: 'new' }, 'Kai', ctx);
    expect(changes['src/new.ts']!.original).toBeNull();
    expect(await runFileTool('list_files', { path: 'src' }, 'Kai', ctx)).toContain('new.ts');
    await runFileTool('propose_delete', { path: 'README.md', summary: 'gone' }, 'Kai', ctx);
    expect(changes['README.md']).toMatchObject({ content: null, original: 'R' });
    await expect(runFileTool('read_file', { path: 'README.md' }, 'Kai', ctx)).rejects.toThrow(/staged for deletion/);
    // reverting to the original unstages
    await runFileTool('propose_file_change', { path: 'src/a.ts', content: 'A', summary: 'revert' }, 'Kai', ctx);
    expect(changes['src/a.ts']).toBeUndefined();
  });

  it('rejects unsafe paths for changes', async () => {
    const { ctx, changes } = setup();
    for (const path of ['../x', '.env', 'node_modules/x', '.git/config', '/abs'])
      await expect(runFileTool('propose_file_change', { path, content: 'x', summary: 's' }, 'Kai', ctx)).rejects.toBeInstanceOf(ToolError);
    expect(changes).toEqual({});
  });
});
