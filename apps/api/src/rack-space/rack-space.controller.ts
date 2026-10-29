import { Controller, Get } from '@nestjs/common';
import { type RackSpaceDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { RackSpaceService } from './rack-space.service';

@Controller('rack-space')
export class RackSpaceController {
  constructor(
    private readonly space: RackSpaceService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get()
  async list(): Promise<RackSpaceDto[]> {
    return this.space.list(await this.currentUser.get());
  }
}
