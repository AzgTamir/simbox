import { Module } from '@nestjs/common';
import { DemoModule } from '../demo/demo.module';
import { TestResetController } from './test-reset.controller';

/** Imported by AppModule only when SIMS_API=fake. */
@Module({ imports: [DemoModule], controllers: [TestResetController] })
export class TestResetModule {}
