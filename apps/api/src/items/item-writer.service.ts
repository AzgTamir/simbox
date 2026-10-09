import { Inject, Injectable } from '@nestjs/common';
import {
  type DevicesApi,
  type InfrastructureApi,
  type Item,
  ObjectKind,
  type OfficeSwitchesApi,
  type UpdateItemRequest,
  type UpdateSwitch,
} from '@simbox/contracts';
import { definedOnly } from '../common/defined';
import { SIMS } from '../sims-api/sims-api.tokens';

type Writer = (id: string, patch: UpdateItemRequest) => Promise<Item>;

/** Switches and PDUs have no project. */
const switchPatch = ({ projectId: _projectId, ...rest }: UpdateItemRequest): UpdateSwitch => definedOnly(rest);

/** Sends an item edit to the SIMS call for its kind. */
@Injectable()
export class ItemWriter {
  private readonly writers: Record<ObjectKind, Writer>;

  constructor(
    @Inject(SIMS.Devices) devices: DevicesApi,
    @Inject(SIMS.OfficeSwitches) officeSwitches: OfficeSwitchesApi,
    @Inject(SIMS.Infrastructure) infrastructure: InfrastructureApi,
  ) {
    this.writers = {
      [ObjectKind.Device]: (id, patch) => devices.update(id, definedOnly(patch)),
      [ObjectKind.OfficeSwitch]: (id, patch) => officeSwitches.update(id, switchPatch(patch)),
      [ObjectKind.DcSwitch]: (id, patch) => infrastructure.update(ObjectKind.DcSwitch, id, switchPatch(patch)),
      [ObjectKind.SerialSwitch]: (id, patch) => infrastructure.update(ObjectKind.SerialSwitch, id, switchPatch(patch)),
      [ObjectKind.Pdu]: (id, patch) => infrastructure.update(ObjectKind.Pdu, id, switchPatch(patch)),
    };
  }

  update(kind: ObjectKind, id: string, patch: UpdateItemRequest): Promise<Item> {
    return this.writers[kind](id, patch);
  }
}
