import { Controller, Get } from '@nestjs/common';
import { type HardwareModelDto } from '@simbox/contracts';
import { HardwareModelsService } from './hardware-models.service';

@Controller('hardware-models')
export class HardwareModelsController {
  constructor(private readonly models: HardwareModelsService) {}

  @Get()
  list(): Promise<HardwareModelDto[]> {
    return this.models.list();
  }
}
