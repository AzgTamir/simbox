import { type RackSpaceDto } from '@simbox/contracts';
import { type RackSlotOwnership } from '../entities';

/** The only DTO with the owning project: lab setup only. */
export const toRackSpaceDto = (s: RackSlotOwnership): RackSpaceDto => ({
  id: s.id,
  rackId: s.rackId,
  startU: s.startU,
  height: s.height,
  projectId: s.projectId,
  note: s.note,
});
