import { Controller, HttpCode, Post } from '@nestjs/common';
import { Public } from '../auth/public.decorator';
import { SeedService } from '../demo/seed.service';
import { FakeSimsStore } from '../sims-api/fake';

/** Only exists with SIMS_API=fake and ENABLE_TEST_RESET=true. The e2e suite calls it between scenarios. */
@Controller('test')
export class TestResetController {
  constructor(
    private readonly store: FakeSimsStore,
    private readonly seed: SeedService,
  ) {}

  @Public()
  @Post('reset')
  @HttpCode(204)
  async reset(): Promise<void> {
    this.store.reset();
    await this.seed.reset();
  }
}
