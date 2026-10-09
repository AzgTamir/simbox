import { Inject, Injectable } from '@nestjs/common';
import { type InfrastructureApi, type InfrastructureKind, type ItemDetailDto, type SimsUser } from '@simbox/contracts';
import { CreationPolicy } from '../access/creation.policy';
import { HardwareModelCatalog } from '../core/hardware-model.catalog';
import { descriptionFor } from '../core/item-fields';
import { ItemDetailService } from '../items/item-detail.service';
import { RackElevationsService } from '../rack-elevations/rack-elevations.service';
import { spotOf } from '../rack-elevations/placement-spot';
import { SIMS } from '../sims-api/sims-api.tokens';
import { type CreateInfrastructureBody } from './dto/infrastructure.body';
import { INFRASTRUCTURE_KINDS, type NewInfrastructure } from './infrastructure-kinds';

/** DC switches, serial switches and PDUs. With a placement, the rules run before SIMS creates anything. */
@Injectable()
export class InfrastructureService {
  constructor(
    @Inject(SIMS.Infrastructure) private readonly infrastructure: InfrastructureApi,
    private readonly catalog: HardwareModelCatalog,
    private readonly policy: CreationPolicy,
    private readonly elevations: RackElevationsService,
    private readonly details: ItemDetailService,
  ) {}

  async create(user: SimsUser, kind: InfrastructureKind, body: CreateInfrastructureBody): Promise<ItemDetailDto> {
    this.policy.assert(user, kind);
    const spec = INFRASTRUCTURE_KINDS[kind];
    const model = await this.catalog.forKind(body.hardwareModelId, kind);
    const input: NewInfrastructure = {
      name: body.name.trim(),
      description: descriptionFor(body.description, model?.description),
      hardwareModelId: model?.id ?? null,
      count: (model ? spec.countFrom(model) : spec.requested(body)) ?? 0,
      ip: body.ip?.trim() ?? '',
    };

    const spot = body.placement ? spotOf(body.placement.rackId, body.placement.uPosition, body.placement.face) : null;
    if (spot) await this.elevations.assertCanPlace(user, { access: 'full', data: spec.draft(input) }, spot);

    const created = await spec.create(this.infrastructure, input);
    if (spot) {
      await this.elevations.place(user, { objectKind: kind, objectId: created.id, ...spot });
    }
    return this.details.of(user, created);
  }
}
