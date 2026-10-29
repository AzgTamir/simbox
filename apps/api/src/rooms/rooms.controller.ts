import { Controller, Get, Param } from '@nestjs/common';
import { type RoomDto, type RoomViewDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { RoomsService } from './rooms.service';

@Controller()
export class RoomsController {
  constructor(
    private readonly rooms: RoomsService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get('rooms')
  list(): Promise<RoomDto[]> {
    return this.rooms.list();
  }

  @Get('sites/:siteId/rooms')
  listInSite(@Param('siteId') siteId: string): Promise<RoomDto[]> {
    return this.rooms.list(siteId);
  }

  @Get('rooms/:id/view')
  async view(@Param('id') id: string): Promise<RoomViewDto> {
    return this.rooms.view(await this.currentUser.get(), id);
  }
}
