import { Controller, Get } from '@nestjs/common';
import { type FloatingDeviceDto } from '@simbox/contracts';
import { FloatingDevicesService } from './floating-devices.service';

@Controller('devices')
export class DevicesController {
  constructor(private readonly floating: FloatingDevicesService) {}

  @Get('floating')
  listFloating(): Promise<FloatingDeviceDto[]> {
    return this.floating.list();
  }
}
