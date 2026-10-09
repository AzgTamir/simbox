import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { type HardwareModelDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { CreateHardwareModelBody, UpdateHardwareModelBody } from './dto/hardware-model.body';
import { HardwareModelsService } from './hardware-models.service';

@Controller('hardware-models')
export class HardwareModelsController {
  constructor(
    private readonly models: HardwareModelsService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get()
  list(): Promise<HardwareModelDto[]> {
    return this.models.list();
  }

  @Post()
  async create(@Body() body: CreateHardwareModelBody): Promise<HardwareModelDto> {
    return this.models.create(await this.currentUser.get(), body);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() body: UpdateHardwareModelBody): Promise<HardwareModelDto> {
    return this.models.update(await this.currentUser.get(), id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id') id: string): Promise<void> {
    await this.models.remove(await this.currentUser.get(), id);
  }
}
