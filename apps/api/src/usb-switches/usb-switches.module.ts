import { Module } from '@nestjs/common';
import { UsbSwitchesController } from './usb-switches.controller';
import { UsbSwitchesService } from './usb-switches.service';

@Module({
  controllers: [UsbSwitchesController],
  providers: [UsbSwitchesService],
})
export class UsbSwitchesModule {}
