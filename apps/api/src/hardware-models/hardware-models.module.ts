import { Module } from '@nestjs/common';
import { HardwareModelsController } from './hardware-models.controller';
import { HardwareModelsService } from './hardware-models.service';

@Module({ controllers: [HardwareModelsController], providers: [HardwareModelsService] })
export class HardwareModelsModule {}
