import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { loadEnvFile } from '../bootstrap/load-env';
import { loadAppConfig } from '../config/app.config';
import { databaseOptions } from '../database/database.options';
import { resetToDemo, seedIfEmpty } from './seed-demo';
import { simboxDemoData } from './simbox-demo-data';

/**
 * `pnpm demo:seed` puts the demo lab in SimBox's tables when they're empty.
 * `pnpm demo:seed -- --reset` wipes SimBox's tables (never SIMS's) and seeds again.
 */
async function main(): Promise<void> {
  loadEnvFile();
  const dataSource = await new DataSource({ ...databaseOptions(loadAppConfig()), migrationsRun: false }).initialize();
  try {
    await dataSource.runMigrations();
    if (process.argv.includes('--reset')) {
      await resetToDemo(dataSource.manager, simboxDemoData);
      console.log('SimBox tables reset to the demo lab.');
    } else {
      const seeded = await seedIfEmpty(dataSource.manager, simboxDemoData);
      console.log(seeded ? 'Seeded the demo lab.' : 'SimBox tables already have rooms; nothing seeded.');
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
