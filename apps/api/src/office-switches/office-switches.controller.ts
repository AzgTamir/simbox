import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { type ItemDetailDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { CreateOfficeSwitchBody, MoveOfficeSwitchBody } from './dto/office-switch.body';
import { OfficeSwitchesService } from './office-switches.service';

@Controller('office-switches')
export class OfficeSwitchesController {
  constructor(
    private readonly officeSwitches: OfficeSwitchesService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Post()
  async create(@Body() body: CreateOfficeSwitchBody): Promise<ItemDetailDto> {
    return this.officeSwitches.create(await this.currentUser.get(), body);
  }

  @Post(':id/move')
  @HttpCode(204)
  async move(@Param('id') id: string, @Body() body: MoveOfficeSwitchBody): Promise<void> {
    await this.officeSwitches.move(await this.currentUser.get(), id, body);
  }

  @Post(':id/disconnect-all')
  @HttpCode(204)
  async disconnectAll(@Param('id') id: string): Promise<void> {
    await this.officeSwitches.disconnectAll(await this.currentUser.get(), id);
  }
}
