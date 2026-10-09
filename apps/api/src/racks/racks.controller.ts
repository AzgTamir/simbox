import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { type RackDto, type RackViewDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { CreateRackBody, UpdateRackBody } from './dto/rack.body';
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

  @Post('racks')
  async create(@Body() body: CreateRackBody): Promise<RackDto> {
    return this.racks.create(await this.currentUser.get(), body);
  }

  @Patch('racks/:id')
  async update(@Param('id') id: string, @Body() body: UpdateRackBody): Promise<RackDto> {
    return this.racks.update(await this.currentUser.get(), id, body);
  }

  @Delete('racks/:id')
  @HttpCode(204)
  async remove(@Param('id') id: string): Promise<void> {
    await this.racks.remove(await this.currentUser.get(), id);
  }
}
