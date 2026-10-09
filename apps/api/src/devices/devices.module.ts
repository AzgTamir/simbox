import { Module } from '@nestjs/common';
import { ItemsModule } from '../items/items.module';
import { DevicesController } from './devices.controller';
import { DevicesService } from './devices.service';
import { FloatingDevicesService } from './floating-devices.service';

@Module({
  imports: [ItemsModule],
  controllers: [DevicesController],
  providers: [DevicesService, FloatingDevicesService],
})
export class DevicesModule {}
