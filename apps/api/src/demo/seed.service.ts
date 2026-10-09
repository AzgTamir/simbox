import { Inject, Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { type AppConfig } from '../config/app.config';
import { APP_CONFIG } from '../config/config.module';
import { resetToDemo, seedIfEmpty } from './seed-demo';
import { simboxDemoData } from './simbox-demo-data';

/** With the fake SIMS, SimBox's tables start as the demo lab so the two agree. */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger('Seed');

  constructor(
    private readonly dataSource: DataSource,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (this.config.simsApi !== 'fake') return;
    if (await seedIfEmpty(this.dataSource.manager, simboxDemoData)) this.logger.log('Seeded the demo lab');
  }

  reset(): Promise<void> {
    return resetToDemo(this.dataSource.manager, simboxDemoData);
  }
}
