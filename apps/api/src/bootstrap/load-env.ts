import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/** Reads apps/api/.env when there is one. Values already set in the environment win. */
export function loadEnvFile(path = resolve(process.cwd(), '.env')): void {
  if (existsSync(path)) process.loadEnvFile(path);
}
