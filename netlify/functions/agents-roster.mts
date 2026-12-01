import type { Config } from '@netlify/functions';
import { prodDeps } from './_lib/deps';
import { rosterHandler } from './_lib/handlers';

export default (req: Request) => rosterHandler(req, prodDeps());
export const config: Config = { path: '/api/agents/roster' };
