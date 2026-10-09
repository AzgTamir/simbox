import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { type RackSpaceDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { CreateRackSpaceBody, UpdateRackSpaceBody } from './dto/rack-space.body';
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

  @Post()
  async create(@Body() body: CreateRackSpaceBody): Promise<RackSpaceDto> {
    return this.space.create(await this.currentUser.get(), body);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: UpdateRackSpaceBody): Promise<RackSpaceDto> {
    return this.space.update(await this.currentUser.get(), id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string): Promise<void> {
    await this.space.remove(await this.currentUser.get(), id);
  }
}
