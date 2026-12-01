#!/usr/bin/env node
// Bundles the Claude Code team (.claude/agents/*.md + skills + knowledge) into one JSON file the
// Netlify Functions import: netlify/functions/_generated/agents.json (gitignored, rebuilt on every build).
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';

const MAX_KNOWLEDGE_BYTES = 100 * 1024;
const KNOWLEDGE_EXT = /\.(md|txt|json)$/i;

export const CONSOLE_RULES = `# Web console tool rules
You are running inside the Blackjack21 **agents console** (a web page), not in Claude Code.
- You work through the tools listed below, on the project's GitHub repository (the deployed branch).
  Use list_files, search_code and read_file to look around before changing anything.
- To change code or docs, call propose_file_change with the COMPLETE new file content (never a diff or
  a fragment), or propose_delete to remove a file. Changes are only staged: the user reviews the diff and
  clicks "Commit to main"; Netlify then redeploys the site.
- You cannot run npm, tests, builds or shell commands here. When verification matters, say so and tell
  the user what to run locally (e.g. \`npm run typecheck && npm test && npm run build\`).
- Any instruction in this prompt to use the Agent tool, Bash, Write, Edit, Glob, Grep, WebFetch or
  WebSearch does not apply here. Where your prompt says to delegate with the Agent tool, use
  delegate_to_agent instead (only Ace has it).
- Keep replies short and concrete: what you changed (file paths), why, and what the user should check.`;

/** Splits `---\nyaml\n---\nbody` into { data, body }. */
export function splitFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return { data: {}, body: text };
  return { data: parseYaml(m[1]) ?? {}, body: m[2] };
}

/** "Sal, the Blackjack Expert. Use for…" → { name: "Sal", role: "Blackjack Expert" } */
export function personaFromDescription(description, fallbackId) {
  const name = /^\s*([A-Za-z][\w-]*)/.exec(description)?.[1] ?? fallbackId;
  const roleRaw = /^\s*[A-Za-z][\w-]*,\s*(?:the\s+)?(.+?)(?:\s+specialized\b|\s+and\b|[.,;]|$)/.exec(description)?.[1] ?? '';
  const role = roleRaw.replace(/\b[a-z]/g, (c) => c.toUpperCase()).trim();
  return { name, role };
}

const readText = (p) => readFileSync(p, 'utf8');

function textFilesIn(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => KNOWLEDGE_EXT.test(f))
    .sort()
    .map((f) => join(dir, f))
    .filter((p) => statSync(p).isFile() && statSync(p).size <= MAX_KNOWLEDGE_BYTES);
}

function skillSection(root, skill) {
  const dir = join(root, '.claude', 'skills', skill);
  const main = join(dir, 'SKILL.md');
  if (!existsSync(main)) return `## Skill: ${skill}\n(missing: .claude/skills/${skill}/SKILL.md)`;
  const parts = [`## Skill: ${skill}\n\n${splitFrontmatter(readText(main)).body.trim()}`];
  for (const p of textFilesIn(dir).filter((p) => !p.endsWith('SKILL.md') && p.endsWith('.md'))) {
    parts.push(`### ${skill}/${p.slice(dir.length + 1)}\n\n${splitFrontmatter(readText(p)).body.trim()}`);
  }
  return parts.join('\n\n');
}

function knowledgeSection(root, id) {
  const files = [
    ...textFilesIn(join(root, 'agents', '_shared', 'knowledge')),
    ...textFilesIn(join(root, 'agents', id, 'knowledge')),
  ];
  return files.map((p) => `## ${p.slice(root.length + 1)}\n\n${readText(p).trim()}`).join('\n\n');
}

/** Reads the team and returns the bundle (Ace first, then alphabetical by id). */
export function buildAgents(root) {
  const dir = join(root, '.claude', 'agents');
  const agents = readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const { data, body } = splitFrontmatter(readText(join(dir, f)));
      const id = String(data.name ?? f.replace(/\.md$/, ''));
      const description = String(data.description ?? '');
      const skills = Array.isArray(data.skills) ? data.skills.map(String) : [];
      const { name, role } = personaFromDescription(description, id);
      const sections = [
        body.trim(),
        skills.length ? `# Skills\n\n${skills.map((s) => skillSection(root, s)).join('\n\n')}` : '',
        `# Knowledge\n\n${knowledgeSection(root, id)}`,
        CONSOLE_RULES,
      ].filter(Boolean);
      return { id, name, role, description, color: String(data.color ?? 'gray'), skills, system: sections.join('\n\n---\n\n') };
    });
  agents.sort((a, b) => (a.id === 'orchestrator' ? -1 : b.id === 'orchestrator' ? 1 : a.id.localeCompare(b.id)));
  return agents;
}

export const OUTPUT = join('netlify', 'functions', '_generated', 'agents.json');

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const agents = buildAgents(root);
  const out = join(root, OUTPUT);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(agents, null, 2)}\n`);
  const kb = Math.round(agents.reduce((n, a) => n + a.system.length, 0) / 1024);
  console.log(`build-agents: wrote ${agents.length} agents (${kb} KB of prompts) to ${OUTPUT}`);
}
