import type Anthropic from '@anthropic-ai/sdk';
import type { ModelCall, ModelRequest } from '../../netlify/functions/_lib/runner';
import type { TreeEntry } from '../../netlify/functions/_lib/github';
import type { AgentDef } from '../../netlify/functions/_lib/types';

type Block = Anthropic.Beta.BetaContentBlock;

export const text = (t: string) => ({ type: 'text', text: t, citations: null }) as unknown as Block;
export const toolUse = (id: string, name: string, input: unknown) => ({ type: 'tool_use', id, name, input }) as unknown as Block;

export function msg(content: Block[], stop_reason: Anthropic.Beta.BetaStopReason): Anthropic.Beta.BetaMessage {
  return {
    id: `msg_${Math.random().toString(36).slice(2)}`,
    type: 'message',
    role: 'assistant',
    model: 'claude-opus-5-5',
    content,
    stop_reason,
    stop_sequence: null,
    usage: { input_tokens: 100, output_tokens: 50, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
  } as unknown as Anthropic.Beta.BetaMessage;
}

/** Fake model: `script(req, callIndex)` decides the reply; every request is recorded (deep-cloned). */
export function fakeModel(script: (req: ModelRequest, i: number) => Anthropic.Beta.BetaMessage) {
  const calls: ModelRequest[] = [];
  const call: ModelCall = async (req) => {
    calls.push(structuredClone(req));
    return script(req, calls.length - 1);
  };
  return { call, calls };
}

export const systemOf = (req: ModelRequest) => (Array.isArray(req.system) ? req.system[0]!.text : String(req.system));

export function agent(id: string, name: string): AgentDef {
  return { id, name, role: `${name} role`, description: `${name}, the ${name} role.`, color: 'blue', skills: [], system: `SYSTEM:${id}` };
}
export const TEAM = [agent('orchestrator', 'Ace'), agent('game-developer', 'Kai'), agent('ui-designer', 'Iris')];

export function fakeGitHub(files: Record<string, string>) {
  const reads: string[] = [];
  const tree = (): Promise<TreeEntry[]> => {
    const dirs = new Set<string>();
    for (const p of Object.keys(files)) {
      const parts = p.split('/');
      for (let i = 1; i < parts.length; i++) dirs.add(parts.slice(0, i).join('/'));
    }
    return Promise.resolve([
      ...[...dirs].map((path) => ({ path, type: 'tree' as const, mode: '040000', sha: 'd' })),
      ...Object.keys(files).map((path) => ({ path, type: 'blob' as const, mode: '100644', sha: 'f' })),
    ]);
  };
  return {
    reads,
    tree,
    async listDir(dir: string) {
      const prefix = dir ? `${dir}/` : '';
      return (await tree())
        .filter((e) => e.path.startsWith(prefix) && e.path !== dir && !e.path.slice(prefix.length).includes('/'))
        .map((e) => ({ name: e.path.slice(prefix.length), type: e.type === 'tree' ? ('dir' as const) : ('file' as const) }));
    },
    async readFile(path: string) {
      reads.push(path);
      return files[path] ?? null;
    },
  };
}
