import { Body, Controller, Get, Inject, Post } from '@nestjs/common';
import { type Site, type SitesApi } from '@simbox/contracts';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { CreationPolicy } from '../access/creation.policy';
import { CurrentUser } from '../auth/current-user.service';
import { SIMS } from '../sims-api/sims-api.tokens';

export class CreateSiteBody {
  @IsString()
  @IsNotEmpty({ message: 'Enter a name.' })
  @MaxLength(100)
  name: string;
}

/** Sites are SIMS's; SimBox lists them and checks the creation rule before asking SIMS to add one. */
@Controller('sites')
export class SitesController {
  constructor(
    @Inject(SIMS.Sites) private readonly sites: SitesApi,
    private readonly policy: CreationPolicy,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get()
  list(): Promise<Site[]> {
    return this.sites.list();
  }

  @Post()
  async create(@Body() body: CreateSiteBody): Promise<Site> {
    this.policy.assert(await this.currentUser.get(), 'site');
    return this.sites.create(body.name.trim());
  }
}
