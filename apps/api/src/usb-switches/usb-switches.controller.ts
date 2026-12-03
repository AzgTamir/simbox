import { Controller, Get, Param } from '@nestjs/common';
import { type UsbPortDto, type UsbSwitchDto } from '@simbox/contracts';
import { UsbSwitchesService } from './usb-switches.service';

@Controller('usb-switches')
export class UsbSwitchesController {
  constructor(private readonly usbSwitches: UsbSwitchesService) {}

  @Get()
  list(): Promise<UsbSwitchDto[]> {
    return this.usbSwitches.list();
  }

  @Get(':id/ports')
  ports(@Param('id') id: string): Promise<UsbPortDto[]> {
    return this.usbSwitches.ports(id);
  }
}
