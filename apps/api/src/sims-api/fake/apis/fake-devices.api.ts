import { Injectable } from '@nestjs/common';
import {
  type BulkDevicePatch,
  type BulkResult,
  type CreateDevice,
  type DeviceItem,
  type DevicesApi,
  ObjectKind,
  type UpdateDevice,
} from '@simbox/contracts';
import { ApiException } from '../../../common/api-exception';
import { newDevicePorts } from '../data/port-builders';
import { isVisible } from '../fake-access';
import { assertCanCreate, requireCount, requireKnown, requireName } from '../fake-guards';
import { FakeSimsStore } from '../fake-sims-store';
import { copy, newId, today } from '../fake-util';
import { applyDevicePatch, checkDevicePatch } from './device-patch';

@Injectable()
export class FakeDevicesApi implements DevicesApi {
  constructor(private readonly store: FakeSimsStore) {}

  /** Ports eth0…, the caller as Creator. */
  async create(input: CreateDevice): Promise<DeviceItem> {
    const user = this.store.currentUser();
    const { data } = this.store;
    requireKnown('projectId', [input.projectId], data.projects);
    assertCanCreate(user, ObjectKind.Device, input.projectId);
    requireKnown('centerIds', input.centerIds, data.centers);
    requireKnown('tagIds', input.tagIds, data.tags);
    const device: DeviceItem = {
      kind: ObjectKind.Device,
      id: newId(),
      name: requireName(input.name),
      description: input.description ?? '',
      mandalabId: null,
      projectId: input.projectId,
      creator: user.userName,
      claimedTime: input.projectId ? today() : null,
      isPrivate: false,
      centerIds: [...input.centerIds],
      tagIds: [...input.tagIds],
      hardwareModelId: input.hardwareModelId,
      ports: newDevicePorts(requireCount(input.portCount, 'portCount')),
      outlets: [],
      serial: null,
    };
    data.devices.push(device);
    return copy(device);
  }

  async update(id: string, patch: UpdateDevice): Promise<DeviceItem> {
    const user = this.store.currentUser();
    const device = this.store.get(ObjectKind.Device, id);
    checkDevicePatch(user, device, patch, this.store.data);
    applyDevicePatch(device, patch);
    return copy(device);
  }

  /** Each device on its own: one refusal doesn't stop the rest. */
  async bulkUpdate(ids: string[], patch: BulkDevicePatch): Promise<BulkResult> {
    const user = this.store.currentUser();
    const result: BulkResult = { updated: [], failed: [] };
    for (const id of ids) {
      try {
        const device = this.store.get(ObjectKind.Device, id);
        const { addTagIds, ...rest } = patch;
        const single: UpdateDevice = addTagIds
          ? { ...rest, tagIds: [...new Set([...device.tagIds, ...addTagIds])] }
          : rest;
        checkDevicePatch(user, device, single, this.store.data);
        applyDevicePatch(device, single);
        result.updated.push(id);
      } catch (e) {
        if (!(e instanceof ApiException)) throw e;
        result.failed.push({ id, message: e.message });
      }
    }
    return result;
  }

  async listNotOnOfficeSwitch(): Promise<DeviceItem[]> {
    const user = this.store.currentUser();
    const free = this.store.data.devices.filter(
      (d) => isVisible(user, d) && !d.ports.some((p) => p.switchPort?.switchKind === ObjectKind.OfficeSwitch),
    );
    return copy(free);
  }
}
