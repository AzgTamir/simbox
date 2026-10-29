import { Controller, Get, Inject } from '@nestjs/common';
import { type Site, type SitesApi } from '@simbox/contracts';
import { SIMS } from '../sims-api/sims-api.tokens';

/** Sites are SIMS's; SimBox lists them. */
@Controller('sites')
export class SitesController {
  constructor(@Inject(SIMS.Sites) private readonly sites: SitesApi) {}

  @Get()
  list(): Promise<Site[]> {
    return this.sites.list();
  }
}
