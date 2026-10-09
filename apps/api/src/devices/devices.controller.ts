import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { type BulkResult, type FloatingDeviceDto, type ItemDetailDto } from '@simbox/contracts';
import { CurrentUser } from '../auth/current-user.service';
import { DevicesService } from './devices.service';
import { BulkEditBody, CreateDeviceBody } from './dto/device.body';
import { FloatingDevicesService } from './floating-devices.service';

@Controller('devices')
export class DevicesController {
  constructor(
    private readonly devices: DevicesService,
    private readonly floating: FloatingDevicesService,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get('floating')
  async listFloating(): Promise<FloatingDeviceDto[]> {
    return this.floating.list(await this.currentUser.get());
  }

  @Post()
  async create(@Body() body: CreateDeviceBody): Promise<ItemDetailDto> {
    return this.devices.create(await this.currentUser.get(), body);
  }

  @Patch('bulk')
  async bulk(@Body() body: BulkEditBody): Promise<BulkResult> {
    return this.devices.bulk(await this.currentUser.get(), body);
  }
}
