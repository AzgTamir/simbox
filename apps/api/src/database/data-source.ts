import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { loadEnvFile } from '../bootstrap/load-env';
import { loadAppConfig } from '../config/app.config';
import { databaseOptions } from './database.options';

/** For the TypeORM CLI: `pnpm exec typeorm migration:run -d dist/database/data-source.js` (from apps/api). */
loadEnvFile();
export default new DataSource({ ...databaseOptions(loadAppConfig()), migrationsRun: false });
