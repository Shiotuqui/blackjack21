import type Anthropic from '@anthropic-ai/sdk';
import type { GitHub } from './github';
import { validatePath } from './paths';
import type { RunEvent, StagedChange } from './types';

export const READ_LIMIT = 200 * 1024;
export const SEARCH_LIMIT = 50;
export const MAX_FILE_BYTES = 1024 * 1024;

/** Thrown by a tool → returned to the model as a tool_result with is_error: true. */
export class ToolError extends Error {}

export interface FileToolContext {
  github: Pick<GitHub, 'tree' | 'listDir' | 'readFile'>;
  /** shared by Ace and every delegated agent of the run */
  changes: Record<string, StagedChange>;
  emit(e: Omit<RunEvent, 't'>): void;
}

type Tool = Anthropic.Beta.BetaTool;
const obj = (properties: Record<string, unknown>): Tool['input_schema'] => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const str = (description: string) => ({ type: 'string', description });

// Order is fixed (prompt caching: the tools list must be byte-identical between calls).
export const FILE_TOOLS: Tool[] = [
  {
    name: 'list_files',
    description: 'List the direct children (files and directories) of a directory in the repository. Use "" for the repo root.',
    strict: true,
    input_schema: obj({ path: str('Directory path relative to the repo root, e.g. "src/ui" or "" for the root.') }),
  },
  {
    name: 'read_file',
    description: 'Read a text file from the repository. If the file has a change staged in this run, the staged content is returned. Files over 200 KB are truncated.',
    strict: true,
    input_schema: obj({ path: str('File path relative to the repo root, e.g. "src/App.tsx".') }),
  },
  {
    name: 'search_code',
    description: `Find files whose path contains the query (case-insensitive). Returns up to ${SEARCH_LIMIT} paths. Searches file names/paths only, not file contents.`,
    strict: true,
    input_schema: obj({ query: str('Part of a file name or path, e.g. "TableScreen" or "docs/ux".') }),
  },
  {
    name: 'propose_file_change',
    description:
      'Stage a new or changed file for the user to review and commit. `content` must be the COMPLETE new file content (not a diff or fragment). Calling it again for the same path replaces the staged content.',
    strict: true,
    input_schema: obj({
      path: str('File path relative to the repo root.'),
      content: str('The complete new content of the file.'),
      summary: str('One line describing the change, used in the commit message.'),
    }),
  },
  {
    name: 'propose_delete',
    description: 'Stage the deletion of a file for the user to review and commit.',
    strict: true,
    input_schema: obj({ path: str('File path relative to the repo root.'), summary: str('One line explaining why the file is removed.') }),
  },
];

export const DELEGATE_TOOL: Tool = {
  name: 'delegate_to_agent',
  description:
    'Hand a task to one specialist on your team and get their final answer back. They can read the repo and stage file changes in this same run (shared with you), but cannot delegate further. Give a complete, self-contained brief. You may call this several times in one turn to work in parallel.',
  strict: true,
  input_schema: obj({
    agent_id: {
      type: 'string',
      description: 'The agent id, e.g. "game-developer" (Kai), "ui-designer" (Iris), "blackjack-expert" (Sal).',
    },
    task: str('The full task brief for that agent: goal, relevant files, constraints and what to report back.'),
  }),
};

function requireString(input: unknown, key: string, { allowEmpty = false } = {}): string {
  if (typeof input !== 'object' || input === null) throw new ToolError('tool input must be an object');
  const v = (input as Record<string, unknown>)[key];
  if (typeof v !== 'string') throw new ToolError(`"${key}" is required and must be a string`);
  if (!allowEmpty && v.trim() === '') throw new ToolError(`"${key}" must not be empty`);
  return v;
}

function safePath(raw: unknown, allowRoot = false): string {
  try {
    return validatePath(raw, { allowRoot });
  } catch (e) {
    throw new ToolError((e as Error).message);
  }
}

async function originalOf(ctx: FileToolContext, path: string): Promise<string | null> {
  const staged = ctx.changes[path];
  return staged ? staged.original : ctx.github.readFile(path);
}

/** Runs one file tool. Returns the tool_result text; throws ToolError for model-fixable problems. */
export async function runFileTool(name: string, input: unknown, who: string, ctx: FileToolContext): Promise<string> {
  switch (name) {
    case 'list_files': {
      const path = safePath(requireString(input, 'path', { allowEmpty: true }), true);
      let items;
      try {
        items = await ctx.github.listDir(path);
      } catch (e) {
        throw new ToolError((e as Error).message);
      }
      // include files staged in this run that don't exist on the branch yet
      const prefix = path ? `${path}/` : '';
      for (const c of Object.values(ctx.changes)) {
        if (c.original === null && c.content !== null && c.path.startsWith(prefix)) {
          const rest = c.path.slice(prefix.length);
          const name = rest.split('/')[0]!;
          if (!items.some((i) => i.name === name)) items.push({ name, type: rest.includes('/') ? 'dir' : 'file' });
        }
      }
      ctx.emit({ agent: who, kind: 'list', text: `${who} listed ${path || '/'}` });
      return items.length
        ? items.map((i) => (i.type === 'dir' ? `${i.name}/` : i.name)).sort().join('\n')
        : '(empty directory)';
    }
    case 'read_file': {
      const path = safePath(requireString(input, 'path'));
      const staged = ctx.changes[path];
      let text: string | null;
      if (staged) {
        if (staged.content === null) throw new ToolError(`${path} is staged for deletion in this run`);
        text = staged.content;
      } else {
        text = await ctx.github.readFile(path);
        if (text === null) throw new ToolError(`File not found: ${path}`);
      }
      ctx.emit({ agent: who, kind: 'read', text: `${who} read ${path}${staged ? ' (staged)' : ''}` });
      if (text.length > READ_LIMIT) {
        return `${text.slice(0, READ_LIMIT)}\n\n[truncated: file is ${text.length} characters; only the first ${READ_LIMIT} are shown]`;
      }
      return text;
    }
    case 'search_code': {
      const q = requireString(input, 'query').toLowerCase();
      const paths = new Set((await ctx.github.tree()).filter((e) => e.type === 'blob').map((e) => e.path));
      for (const c of Object.values(ctx.changes)) {
        if (c.content === null) paths.delete(c.path);
        else paths.add(c.path);
      }
      const hits = [...paths].filter((p) => p.toLowerCase().includes(q)).sort().slice(0, SEARCH_LIMIT);
      ctx.emit({ agent: who, kind: 'search', text: `${who} searched for "${q.slice(0, 60)}"` });
      return hits.length ? hits.join('\n') : `No file paths contain "${q}".`;
    }
    case 'propose_file_change': {
      const path = safePath(requireString(input, 'path'));
      const content = requireString(input, 'content', { allowEmpty: true });
      const summary = requireString(input, 'summary').trim().slice(0, 300);
      if (Buffer.byteLength(content, 'utf8') > MAX_FILE_BYTES) throw new ToolError('content is larger than 1 MB');
      const original = await originalOf(ctx, path);
      if (original === content) {
        delete ctx.changes[path];
        ctx.emit({ agent: who, kind: 'info', text: `${who}'s change to ${path} matches the branch — nothing staged` });
        return `No change: the content is identical to ${path} on the branch, so nothing is staged for it.`;
      }
      ctx.changes[path] = { path, content, original, summary, by: who };
      ctx.emit({ agent: who, kind: 'change', text: `${who} proposed change to ${path}` });
      return `Staged ${original === null ? 'new file' : 'change to'} ${path}. The user will review it and commit.`;
    }
    case 'propose_delete': {
      const path = safePath(requireString(input, 'path'));
      const summary = requireString(input, 'summary').trim().slice(0, 300);
      const original = await originalOf(ctx, path);
      if (original === null) {
        delete ctx.changes[path];
        return `${path} does not exist on the branch; any staged new file was dropped.`;
      }
      ctx.changes[path] = { path, content: null, original, summary, by: who };
      ctx.emit({ agent: who, kind: 'change', text: `${who} proposed deleting ${path}` });
      return `Staged deletion of ${path}. The user will review it and commit.`;
    }
    default:
      throw new ToolError(`Unknown tool: ${name}`);
  }
}
