export interface BundledAgent {
  id: string;
  name: string;
  role: string;
  description: string;
  color: string;
  skills: string[];
  system: string;
}
export const CONSOLE_RULES: string;
export const OUTPUT: string;
export function splitFrontmatter(text: string): { data: Record<string, unknown>; body: string };
export function personaFromDescription(description: string, fallbackId: string): { name: string; role: string };
export function buildAgents(root: string): BundledAgent[];
