import { Inject, Injectable } from '@nestjs/common';
import {
  type BulkResult,
  type DeviceItem,
  type DevicesApi,
  type ItemDetailDto,
  ObjectKind,
  RuleMessages,
  SimBoxMessages,
  type SimsUser,
} from '@simbox/contracts';
import { CreationPolicy } from '../access/creation.policy';
import { definedOnly } from '../common/defined';
import { HardwareModelCatalog } from '../core/hardware-model.catalog';
import { descriptionFor } from '../core/item-fields';
import { ItemLoader } from '../core/item-loader.service';
import { ItemEditCheck } from '../items/item-edit.check';
import { ItemDetailService } from '../items/item-detail.service';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';
import { SIMS } from '../sims-api/sims-api.tokens';
import { type BulkEditBody, type CreateDeviceBody } from './dto/device.body';

@Injectable()
export class DevicesService {
  constructor(
    @Inject(SIMS.Devices) private readonly devices: DevicesApi,
    private readonly loader: ItemLoader,
    private readonly catalog: HardwareModelCatalog,
    private readonly policy: CreationPolicy,
    private readonly check: ItemEditCheck,
    private readonly kinds: ObjectKindRegistry,
    private readonly details: ItemDetailService,
  ) {}

  /** From a hardware model (ports and default description come from it) or from scratch. Starts floating. */
  async create(user: SimsUser, body: CreateDeviceBody): Promise<ItemDetailDto> {
    this.policy.assert(user, 'device', body.projectId);
    const model = await this.catalog.forKind(body.hardwareModelId, ObjectKind.Device);
    const device = await this.devices.create({
      name: body.name.trim(),
      description: descriptionFor(body.description, model?.description),
      projectId: body.projectId ?? null,
      centerIds: body.centerIds,
      tagIds: body.tagIds,
      hardwareModelId: model?.id ?? null,
      portCount: model ? (model.portCount ?? 0) : (body.portCount ?? 0),
    });
    return this.details.of(user, device);
  }

  /** Devices you can't change are reported as failed; the rest go to SIMS in one call. */
  async bulk(user: SimsUser, body: BulkEditBody): Promise<BulkResult> {
    const patch = definedOnly(body.patch);
    this.check.assertCanMoveToProject(user, patch.projectId);
    if (patch.hardwareModelId !== undefined)
      await this.catalog.forKind(patch.hardwareModelId, ObjectKind.Device, 'patch.hardwareModelId');

    const ids = [...new Set(body.ids)];
    const found = await this.loader.many(ids.map((id) => ({ kind: ObjectKind.Device, id })));
    const failed: BulkResult['failed'] = [];
    const allowed: string[] = [];
    for (const id of ids) {
      const view = found.get(id);
      if (!view) failed.push({ id, message: SimBoxMessages.notFound });
      else if (view.access !== 'full') failed.push({ id, message: SimBoxMessages.restricted });
      else if (!this.kinds.canEdit(user, view.data as DeviceItem))
        failed.push({ id, message: RuleMessages.cantChangeDevice });
      else allowed.push(id);
    }
    if (!allowed.length) return { updated: [], failed };
    const result = await this.devices.bulkUpdate(allowed, patch);
    return { updated: result.updated, failed: [...failed, ...result.failed] };
  }
}
