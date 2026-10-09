import { Injectable } from '@nestjs/common';
import {
  type CreateOfficeSwitch,
  ObjectKind,
  type OfficeMoveMode,
  type OfficeSwitchItem,
  type OfficeSwitchesApi,
  type UpdateSwitch,
} from '@simbox/contracts';
import { officePortType, switchPorts } from '../data/port-builders';
import { assertCanCreate, assertCanEdit, requireCount, requireKnown, requireName } from '../fake-guards';
import { unplugSwitch } from '../fake-links';
import { FakeSimsStore } from '../fake-sims-store';
import { copy, newId } from '../fake-util';
import { applySwitchPatch } from './switch-patch';

/** SIMS doesn't know room types; SimBox checks those before calling. */
@Injectable()
export class FakeOfficeSwitchesApi implements OfficeSwitchesApi {
  constructor(private readonly store: FakeSimsStore) {}

  async listByRoom(roomId: string): Promise<OfficeSwitchItem[]> {
    this.store.currentUser();
    return copy(this.store.data.officeSwitches.filter((s) => s.roomId === roomId));
  }

  /** All ports up front, the caller as Owner. */
  async create(input: CreateOfficeSwitch): Promise<OfficeSwitchItem> {
    const user = this.store.currentUser();
    assertCanCreate(user, ObjectKind.OfficeSwitch);
    requireKnown('centerIds', input.centerIds, this.store.data.centers);
    requireKnown('tagIds', input.tagIds, this.store.data.tags);
    const sw: OfficeSwitchItem = {
      kind: ObjectKind.OfficeSwitch,
      id: newId(),
      name: requireName(input.name),
      description: input.description ?? '',
      mandalabId: null,
      hardwareModelId: input.hardwareModelId,
      tagIds: [...input.tagIds],
      ports: switchPorts(requireCount(input.portCount, 'portCount'), officePortType),
      type: 'Office switch',
      ip: input.ip ?? '',
      mac: input.mac ?? '',
      owner: user.userName,
      centerIds: [...input.centerIds],
      roomId: input.roomId,
    };
    this.store.data.officeSwitches.push(sw);
    return copy(sw);
  }

  async update(id: string, patch: UpdateSwitch): Promise<OfficeSwitchItem> {
    const sw = this.editable(id);
    applySwitchPatch(sw, patch, this.store.data);
    return copy(sw);
  }

  /** withDevices: cables stay, so the devices go along. disconnectFirst: everything is unplugged first. */
  async moveToRoom(id: string, roomId: string, mode: OfficeMoveMode): Promise<void> {
    const sw = this.editable(id);
    if (mode === 'disconnectFirst') unplugSwitch(this.store.data, sw);
    sw.roomId = roomId;
  }

  async disconnectAll(id: string): Promise<void> {
    unplugSwitch(this.store.data, this.editable(id));
  }

  private editable(id: string): OfficeSwitchItem {
    const user = this.store.currentUser();
    const sw = this.store.get(ObjectKind.OfficeSwitch, id);
    assertCanEdit(user, sw);
    return sw;
  }
}
