import { Controller, Get, Inject } from '@nestjs/common';
import { type ReferenceApi, type ReferenceDto, type SitesApi } from '@simbox/contracts';
import { SIMS } from '../sims-api/sims-api.tokens';

/** Every lookup list the web needs, in one call. */
@Controller('reference')
export class ReferenceController {
  constructor(
    @Inject(SIMS.Sites) private readonly sites: SitesApi,
    @Inject(SIMS.Reference) private readonly reference: ReferenceApi,
  ) {}

  @Get()
  async get(): Promise<ReferenceDto> {
    const [sites, projects, centers, networks, tags] = await Promise.all([
      this.sites.list(),
      this.reference.projects(),
      this.reference.centers(),
      this.reference.networks(),
      this.reference.tags(),
    ]);
    return { sites, projects, centers, networks, tags };
  }
}
