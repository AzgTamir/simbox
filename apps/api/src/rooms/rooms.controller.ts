import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { type RoomDto, type RoomViewDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { CreateRoomBody, UpdateRoomBody } from './dto/room.body';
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

  @Post('rooms')
  async create(@Body() body: CreateRoomBody): Promise<RoomDto> {
    return this.rooms.create(await this.currentUser.get(), body);
  }

  @Patch('rooms/:id')
  async update(@Param('id') id: string, @Body() body: UpdateRoomBody): Promise<RoomDto> {
    return this.rooms.update(await this.currentUser.get(), id, body);
  }

  @Delete('rooms/:id')
  @HttpCode(204)
  async remove(@Param('id') id: string): Promise<void> {
    await this.rooms.remove(await this.currentUser.get(), id);
  }
}
