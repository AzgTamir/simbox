import { type SimsApiMode } from '../sims-api/sims-api.module';

export type DbConfig =
  | { type: 'sqlite'; path: string }
  | {
      type: 'mssql';
      host: string;
      port: number;
      username: string;
      password: string;
      database: string;
      encrypt: boolean;
    };

/** Everything the API reads from the environment, typed, with the defaults from .env.example. */
export interface AppConfig {
  port: number;
  simsApi: SimsApiMode;
  /** Mounts POST /api/test/reset. Only for the e2e suite, and only works with SIMS_API=fake. */
  testReset: boolean;
  db: DbConfig;
  /** SIMS_SITE_TABLE / SIMS_PROJECT_TABLE are read by their migration, not here. */
  migrateOnStart: boolean;
  /** Cookie that carries the SIMS JWT, when SIMS uses one. The Bearer header always works. */
  jwtCookie: string | null;
  /** Empty = same origin only. */
  corsOrigins: string[];
}

type Env = Record<string, string | undefined>;

const text = (env: Env, key: string, fallback: string): string => env[key]?.trim() || fallback;
const optional = (env: Env, key: string): string | null => env[key]?.trim() || null;
const flag = (env: Env, key: string, fallback: boolean): boolean => {
  const value = env[key]?.trim().toLowerCase();
  return value ? value === 'true' || value === '1' : fallback;
};
const int = (env: Env, key: string, fallback: number): number => {
  const value = Number.parseInt(env[key] ?? '', 10);
  return Number.isFinite(value) ? value : fallback;
};

function loadDb(env: Env): DbConfig {
  if (text(env, 'DB_TYPE', 'sqlite') === 'mssql') {
    return {
      type: 'mssql',
      host: text(env, 'MSSQL_HOST', 'localhost'),
      port: int(env, 'MSSQL_PORT', 1433),
      username: text(env, 'MSSQL_USER', 'sa'),
      password: env.MSSQL_PASSWORD ?? '',
      database: text(env, 'MSSQL_DATABASE', 'sims'),
      encrypt: flag(env, 'MSSQL_ENCRYPT', false),
    };
  }
  return { type: 'sqlite', path: text(env, 'SQLITE_PATH', '.data/simbox.sqlite') };
}

function loadSimsApi(env: Env): SimsApiMode {
  const mode = text(env, 'SIMS_API', 'real');
  if (mode !== 'real' && mode !== 'fake') throw new Error(`SIMS_API must be "real" or "fake", got "${mode}".`);
  return mode;
}

export function loadAppConfig(env: Env = process.env): AppConfig {
  return {
    port: int(env, 'PORT', 3000),
    simsApi: loadSimsApi(env),
    testReset: flag(env, 'ENABLE_TEST_RESET', false),
    db: loadDb(env),
    migrateOnStart: flag(env, 'DB_MIGRATE_ON_START', true),
    jwtCookie: optional(env, 'SIMS_JWT_COOKIE'),
    corsOrigins: text(env, 'CORS_ORIGINS', '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  };
}
