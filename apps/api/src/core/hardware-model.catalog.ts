import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type HardwareModelDto, type HardwareModelUsageApi, type ObjectKind } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { Errors } from '../common/errors';
import { HardwareModel } from '../database/entities';
import { toHardwareModelDto } from '../database/mappers';
import { SIMS } from '../sims-api/sims-api.tokens';
import { byId, findIn } from './chunked';

/** Read side of the hardware model catalog, with "in use" counts from SIMS. */
@Injectable()
export class HardwareModelCatalog {
  constructor(
    @InjectRepository(HardwareModel) private readonly models: Repository<HardwareModel>,
    @Inject(SIMS.HardwareModelUsage) private readonly usage: HardwareModelUsageApi,
  ) {}

  find(id: string | null | undefined): Promise<HardwareModel | null> {
    return id ? this.models.findOneBy({ id }) : Promise.resolve(null);
  }

  /** The model a new or edited item should use: null for none; 400 when it's gone or made for another kind. */
  async forKind(
    id: string | null | undefined,
    kind: ObjectKind,
    field = 'hardwareModelId',
  ): Promise<HardwareModel | null> {
    if (!id) return null;
    const model = await this.find(id);
    if (!model) throw Errors.invalid(field, 'That hardware model no longer exists.');
    if (model.kind !== kind) throw Errors.invalid(field, 'That hardware model is for another kind of item.');
    return model;
  }

  async byIds(ids: (string | null | undefined)[]): Promise<Map<string, HardwareModel>> {
    const wanted = ids.filter((id): id is string => !!id);
    return wanted.length ? byId(await findIn(this.models, 'id', wanted)) : new Map();
  }

  all(): Promise<HardwareModel[]> {
    return this.models.find({ order: { manufacturer: 'ASC', model: 'ASC' } });
  }

  async withUsage(models: HardwareModel[]): Promise<HardwareModelDto[]> {
    if (!models.length) return [];
    const counts = await this.usage.countByModel(models.map((m) => m.id));
    return models.map((m) => toHardwareModelDto(m, counts[m.id] ?? 0));
  }

  async dto(id: string | null | undefined): Promise<HardwareModelDto | null> {
    const model = await this.find(id);
    return model ? (await this.withUsage([model]))[0] : null;
  }
}
