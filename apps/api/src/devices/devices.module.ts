import { Module } from '@nestjs/common';
import { DevicesController } from './devices.controller';
import { FloatingDevicesService } from './floating-devices.service';

@Module({
  controllers: [DevicesController],
  providers: [FloatingDevicesService],
})
export class DevicesModule {}
