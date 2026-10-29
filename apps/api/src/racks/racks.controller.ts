import { Controller, Get, Param } from '@nestjs/common';
import { type RackDto, type RackViewDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { RacksService } from './racks.service';

@Controller()
export class RacksController {
  constructor(
    private readonly racks: RacksService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get('racks')
  list(): Promise<RackDto[]> {
    return this.racks.list();
  }

  @Get('rooms/:roomId/racks')
  listInRoom(@Param('roomId') roomId: string): Promise<RackDto[]> {
    return this.racks.list(roomId);
  }

  @Get('racks/:id/view')
  async view(@Param('id') id: string): Promise<RackViewDto> {
    return this.racks.view(await this.currentUser.get(), id);
  }
}
