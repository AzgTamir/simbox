import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../app.module';
import { configureApp } from '../bootstrap/configure-app';
import { type AppConfig, loadAppConfig } from '../config/app.config';
import { fakeTokenFor } from '../sims-api/fake';

/** The real app on the fake SIMS and an in-memory SQLite, seeded with the demo lab. */
export async function createTestApp(): Promise<INestApplication> {
  const config: AppConfig = {
    ...loadAppConfig({}),
    simsApi: 'fake',
    testReset: true,
    db: { type: 'sqlite', path: ':memory:' },
    migrateOnStart: true,
    corsOrigins: [],
  };
  const moduleRef = await Test.createTestingModule({ imports: [AppModule.forRoot(config)] }).compile();
  const app = configureApp(moduleRef.createNestApplication({ logger: false }), config);
  await app.init();
  return app;
}

export const bearer = (userName: string): string => `Bearer ${fakeTokenFor(userName)}`;
