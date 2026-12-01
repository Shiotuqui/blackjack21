import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildAgents, CONSOLE_RULES, personaFromDescription, splitFrontmatter } from '../../scripts/build-agents.mjs';
import { delegateTool } from '../../netlify/functions/_lib/runner';
import { FILE_TOOLS } from '../../netlify/functions/_lib/tools';

const agents = buildAgents(resolve(__dirname, '../..'));

describe('build-agents', () => {
  it('bundles all 11 agents, Ace first', () => {
    expect(agents).toHaveLength(11);
    expect(agents[0]).toMatchObject({ id: 'orchestrator', name: 'Ace', role: 'Team Lead', color: 'yellow' });
    expect(agents.map((a) => a.name).sort()).toEqual(['Ace', 'Atlas', 'Iris', 'Joker', 'Juno', 'Kai', 'Nova', 'Paige', 'Quinn', 'Sal', 'Sigma']);
  });

  it('system prompt = body + skills + knowledge + console rules', () => {
    const kai = agents.find((a) => a.id === 'game-developer')!;
    expect(kai.role).toBe('Game Developer');
    expect(kai.system).toContain('You are Kai');
    expect(kai.skills).toContain('typescript-game-engine');
    expect(kai.system).toContain('## Skill: typescript-game-engine');
    expect(kai.system).toContain('# TypeScript game engine');
    expect(kai.system).not.toMatch(/^name: typescript-game-engine/m); // skill frontmatter stripped
    expect(kai.system).toContain('agents/_shared/knowledge/project-brief.md');
    expect(kai.system).toContain(CONSOLE_RULES);
    expect(kai.system).not.toMatch(/^---\nname:/); // agent frontmatter stripped
  });

  it('Ace gets the delegate tool listing every other agent', () => {
    const tool = delegateTool(agents, 'orchestrator');
    expect(tool.name).toBe('delegate_to_agent');
    const schema = (tool as { input_schema: { properties: { agent_id: { enum: string[] } } } }).input_schema;
    expect(schema.properties.agent_id.enum).toHaveLength(10);
    expect(schema.properties.agent_id.enum).not.toContain('orchestrator');
    for (const t of FILE_TOOLS) expect(t.input_schema).toMatchObject({ additionalProperties: false });
  });

  it('parses persona and frontmatter', () => {
    expect(personaFromDescription('Iris, the UI Designer specialized in glass.', 'x')).toEqual({ name: 'Iris', role: 'UI Designer' });
    expect(splitFrontmatter('---\nname: a\nskills:\n  - b\n---\nBody').data).toEqual({ name: 'a', skills: ['b'] });
  });
});
