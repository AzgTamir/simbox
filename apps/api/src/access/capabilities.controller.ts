import { Controller, Get } from '@nestjs/common';
import { type CapabilitiesDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { CapabilitiesService } from './capabilities.service';

@Controller('capabilities')
export class CapabilitiesController {
  constructor(
    private readonly currentUser: CurrentUser,
    private readonly capabilities: CapabilitiesService,
  ) {}

  @Get()
  async get(): Promise<CapabilitiesDto> {
    return this.capabilities.for(await this.currentUser.get());
  }
}
