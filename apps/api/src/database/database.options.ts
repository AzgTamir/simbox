import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { type DataSourceOptions } from 'typeorm';
import { type AppConfig } from '../config/app.config';
import { MIGRATIONS } from '../migrations';
import { ENTITIES } from './entities';

/** One place that turns config into TypeORM options, for the app, the seed CLI and the TypeORM CLI. */
export function databaseOptions(config: AppConfig): DataSourceOptions {
  const common = {
    entities: ENTITIES,
    migrations: MIGRATIONS,
    migrationsRun: config.migrateOnStart,
    synchronize: false,
  } as const;

  if (config.db.type === 'mssql') {
    const { host, port, username, password, database, encrypt } = config.db;
    return {
      ...common,
      type: 'mssql',
      host,
      port,
      username,
      password,
      database,
      options: { encrypt, trustServerCertificate: !encrypt },
    };
  }

  const path = config.db.path;
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  return { ...common, type: 'better-sqlite3', database: path };
}
