import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type HardwareModelDto, type HardwareModelUsageApi, type SimsUser } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { CreationPolicy } from '../access/creation.policy';
import { definedOnly } from '../common/defined';
import { Errors } from '../common/errors';
import { HardwareModelCatalog } from '../core/hardware-model.catalog';
import { HardwareModel } from '../database/entities';
import { SIMS } from '../sims-api/sims-api.tokens';
import { type CreateHardwareModelBody, type UpdateHardwareModelBody } from './dto/hardware-model.body';

const modelGone = () => Errors.notFound('That hardware model no longer exists.');

@Injectable()
export class HardwareModelsService {
  constructor(
    @InjectRepository(HardwareModel) private readonly models: Repository<HardwareModel>,
    @Inject(SIMS.HardwareModelUsage) private readonly usage: HardwareModelUsageApi,
    private readonly catalog: HardwareModelCatalog,
    private readonly policy: CreationPolicy,
  ) {}

  async list(): Promise<HardwareModelDto[]> {
    return this.catalog.withUsage(await this.catalog.all());
  }

  async create(user: SimsUser, body: CreateHardwareModelBody): Promise<HardwareModelDto> {
    this.policy.assert(user, 'hardwareModel');
    const model = this.models.create({
      description: null,
      portCount: null,
      outletCount: null,
      ...this.clean(body),
      id: randomUUID(),
    });
    await this.models.insert(model);
    return (await this.catalog.withUsage([model]))[0];
  }

  async update(user: SimsUser, id: string, body: UpdateHardwareModelBody): Promise<HardwareModelDto> {
    this.policy.assert(user, 'hardwareModel');
    const model = await this.get(id);
    Object.assign(model, this.clean(body));
    await this.models.save(model);
    return (await this.catalog.withUsage([model]))[0];
  }

  /** Only models no SIMS item uses. */
  async remove(user: SimsUser, id: string): Promise<void> {
    this.policy.assert(user, 'hardwareModel');
    await this.get(id);
    const counts = await this.usage.countByModel([id]);
    if ((counts[id] ?? 0) > 0) throw Errors.inUse();
    await this.models.delete({ id });
  }

  private async get(id: string): Promise<HardwareModel> {
    const model = await this.catalog.find(id);
    if (!model) throw modelGone();
    return model;
  }

  /** Trims text and turns empty descriptions into null. Fields that weren't sent stay unset. */
  private clean<T extends Partial<CreateHardwareModelBody>>(body: T): Partial<T> {
    const out = definedOnly(body);
    if (out.manufacturer !== undefined) out.manufacturer = out.manufacturer.trim();
    if (out.model !== undefined) out.model = out.model.trim();
    if (out.description !== undefined) out.description = out.description?.trim() || null;
    return out;
  }
}
