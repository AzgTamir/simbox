import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type DevicesApi, type FloatingDeviceDto, ObjectKind, type SimsUser } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { findIn } from '../core/chunked';
import { HardwareModelCatalog } from '../core/hardware-model.catalog';
import { heightOf } from '../core/item-shape';
import { RackElevation } from '../database/entities';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';
import { SIMS } from '../sims-api/sims-api.tokens';

/** Devices that aren't racked and aren't on an office switch: SIMS's list minus what SimBox has racked. */
@Injectable()
export class FloatingDevicesService {
  constructor(
    @Inject(SIMS.Devices) private readonly devices: DevicesApi,
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
    private readonly catalog: HardwareModelCatalog,
    private readonly kinds: ObjectKindRegistry,
  ) {}

  async list(user: SimsUser): Promise<FloatingDeviceDto[]> {
    const candidates = await this.devices.listNotOnOfficeSwitch();
    const racked = await findIn(
      this.elevations,
      'objectId',
      candidates.map((d) => d.id),
    );
    const rackedIds = new Set(racked.filter((e) => e.objectKind === ObjectKind.Device).map((e) => e.objectId));
    const floating = candidates.filter((d) => !rackedIds.has(d.id));
    const models = await this.catalog.byIds(floating.map((d) => d.hardwareModelId));
    const handler = this.kinds.get(ObjectKind.Device);

    return floating
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((d) => ({
        id: d.id,
        name: d.name,
        description: d.description,
        projectId: d.projectId,
        hardwareModelId: d.hardwareModelId,
        uHeight: heightOf(d.hardwareModelId ? models.get(d.hardwareModelId) : null, handler.defaultHeight),
        claimedTime: d.claimedTime,
        canEdit: handler.canEdit(user, d as never),
      }));
  }
}
