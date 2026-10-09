import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './bootstrap/configure-app';
import { loadEnvFile } from './bootstrap/load-env';
import { loadAppConfig } from './config/app.config';

async function bootstrap(): Promise<void> {
  loadEnvFile();
  const config = loadAppConfig();
  const app = configureApp(await NestFactory.create(AppModule.forRoot(config)), config);
  await app.listen(config.port);
  new Logger('SimBox').log(
    `API on http://localhost:${config.port}/api (SIMS: ${config.simsApi}, DB: ${config.db.type})`,
  );
}

void bootstrap();
