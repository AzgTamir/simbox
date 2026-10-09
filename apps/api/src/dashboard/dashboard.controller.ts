import { Controller, Get } from '@nestjs/common';
import { type DashboardDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(
    private readonly dashboard: DashboardService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get()
  async get(): Promise<DashboardDto> {
    return this.dashboard.get(await this.currentUser.get());
  }
}
