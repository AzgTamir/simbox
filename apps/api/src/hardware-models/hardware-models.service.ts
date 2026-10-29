import { Injectable } from '@nestjs/common';
import { type HardwareModelDto } from '@simbox/contracts';
import { HardwareModelCatalog } from '../core/hardware-model.catalog';

/** The model catalog, read-only: models are managed in SIMS. */
@Injectable()
export class HardwareModelsService {
  constructor(private readonly catalog: HardwareModelCatalog) {}

  async list(): Promise<HardwareModelDto[]> {
    return this.catalog.withUsage(await this.catalog.all());
  }
}
