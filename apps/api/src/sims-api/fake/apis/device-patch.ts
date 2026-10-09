import { type DeviceItem, ObjectKind, type SimsUser, type UpdateDevice } from '@simbox/contracts';
import { FakeErrors } from '../fake-errors';
import { assertCanCreate, assertCanEdit, requireKnown, requireName } from '../fake-guards';
import { type FakeSimsData } from '../fake-sims-data';
import { today } from '../fake-util';

/** Checks one device edit the way SIMS would. Throws the first refusal. */
export function checkDevicePatch(u: SimsUser, device: DeviceItem, patch: UpdateDevice, data: FakeSimsData): void {
  assertCanEdit(u, device);
  if (patch.name !== undefined) requireName(patch.name);
  requireKnown('centerIds', patch.centerIds ?? [], data.centers);
  requireKnown('tagIds', patch.tagIds ?? [], data.tags);
  const movesProject = patch.projectId !== undefined && patch.projectId !== device.projectId;
  if (!movesProject) return;
  if (device.isPrivate && device.creator !== u.userName) throw FakeErrors.privateDevice();
  requireKnown('projectId', [patch.projectId], data.projects);
  assertCanCreate(u, ObjectKind.Device, patch.projectId ?? null);
}

/** Applies a checked edit. A new project restarts the claim date. */
export function applyDevicePatch(device: DeviceItem, patch: UpdateDevice): void {
  const { name, description, projectId, centerIds, tagIds, hardwareModelId } = patch;
  if (name !== undefined) device.name = name.trim();
  if (description !== undefined) device.description = description;
  if (centerIds !== undefined) device.centerIds = [...centerIds];
  if (tagIds !== undefined) device.tagIds = [...tagIds];
  if (hardwareModelId !== undefined) device.hardwareModelId = hardwareModelId;
  if (projectId !== undefined && projectId !== device.projectId) {
    device.projectId = projectId;
    device.claimedTime = projectId ? today() : null;
  }
}
