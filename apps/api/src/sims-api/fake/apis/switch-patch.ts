import { type PduItem, type SwitchItem, type UpdateSwitch } from '@simbox/contracts';
import { requireKnown, requireName } from '../fake-guards';
import { type FakeSimsData } from '../fake-sims-data';

/** Edits a switch or PDU. Fields the kind doesn't have (centers on a DC switch, tags on a PDU) are ignored. */
export function applySwitchPatch(item: SwitchItem | PduItem, patch: UpdateSwitch, data: FakeSimsData): void {
  const { name, description, centerIds, tagIds, hardwareModelId } = patch;
  requireKnown('centerIds', centerIds ?? [], data.centers);
  requireKnown('tagIds', tagIds ?? [], data.tags);
  if (name !== undefined) item.name = requireName(name);
  if (description !== undefined) item.description = description;
  if (hardwareModelId !== undefined) item.hardwareModelId = hardwareModelId;
  if (centerIds !== undefined && 'centerIds' in item) item.centerIds = [...centerIds];
  if (tagIds !== undefined && 'tagIds' in item) item.tagIds = [...tagIds];
}
