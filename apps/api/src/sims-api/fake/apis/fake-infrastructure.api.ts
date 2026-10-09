import { Injectable } from '@nestjs/common';
import {
  type CreateDcSwitch,
  type CreatePdu,
  type CreateSerialSwitch,
  type DcSwitchItem,
  type InfrastructureApi,
  type InfrastructureKind,
  type Item,
  ObjectKind,
  type PduItem,
  PortType,
  type SerialSwitchItem,
  type UpdateSwitch,
} from '@simbox/contracts';
import { emptyOutlets, SERIAL_SPEED, switchPorts } from '../data/port-builders';
import { assertCanCreate, assertCanEdit, requireCount, requireName } from '../fake-guards';
import { FakeSimsStore } from '../fake-sims-store';
import { copy, newId } from '../fake-util';
import { applySwitchPatch } from './switch-patch';

/** DC switches, serial switches and PDUs. Every port / outlet exists from creation. */
@Injectable()
export class FakeInfrastructureApi implements InfrastructureApi {
  constructor(private readonly store: FakeSimsStore) {}

  async createDcSwitch(input: CreateDcSwitch): Promise<DcSwitchItem> {
    const sw: DcSwitchItem = {
      ...this.base(ObjectKind.DcSwitch, input),
      kind: ObjectKind.DcSwitch,
      tagIds: [],
      ports: switchPorts(requireCount(input.portCount, 'portCount'), () => PortType.Rj45),
      type: 'DC switch',
      ip: input.ip ?? '',
    };
    this.store.data.dcSwitches.push(sw);
    return copy(sw);
  }

  async createSerialSwitch(input: CreateSerialSwitch): Promise<SerialSwitchItem> {
    const sw: SerialSwitchItem = {
      ...this.base(ObjectKind.SerialSwitch, input),
      kind: ObjectKind.SerialSwitch,
      tagIds: [],
      ports: switchPorts(requireCount(input.portCount, 'portCount'), () => PortType.Serial, SERIAL_SPEED),
      type: 'Serial switch',
    };
    this.store.data.serialSwitches.push(sw);
    return copy(sw);
  }

  async createPdu(input: CreatePdu): Promise<PduItem> {
    const pdu: PduItem = {
      ...this.base(ObjectKind.Pdu, input),
      kind: ObjectKind.Pdu,
      outlets: emptyOutlets(requireCount(input.outletCount, 'outletCount')),
    };
    this.store.data.pdus.push(pdu);
    return copy(pdu);
  }

  async update(kind: InfrastructureKind, id: string, patch: UpdateSwitch): Promise<Item> {
    const user = this.store.currentUser();
    const item = this.store.get(kind, id);
    assertCanEdit(user, item);
    applySwitchPatch(item, patch, this.store.data);
    return copy(item);
  }

  /** Checks the right to create, then the fields every kind shares. */
  private base(kind: InfrastructureKind, input: CreateDcSwitch | CreateSerialSwitch | CreatePdu) {
    assertCanCreate(this.store.currentUser(), kind);
    return {
      id: newId(),
      name: requireName(input.name),
      description: input.description ?? '',
      mandalabId: null,
      hardwareModelId: input.hardwareModelId,
      zoneId: input.zoneId ?? null,
    };
  }
}
