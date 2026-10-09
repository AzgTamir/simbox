import { type BulkDevicePatch } from '@simbox/contracts';

/** '' = keep as is. Project 'none' = no project. */
export interface BulkValues {
  addTag: string;
  centerId: string;
  modelId: string;
  projectId: string;
  description: string;
}

/** Only what the form changes. `addTagId` is the tag after a new one has been created. */
export function bulkPatch(v: BulkValues, addTagId: string | null): BulkDevicePatch {
  const patch: BulkDevicePatch = {};
  if (addTagId) patch.addTagIds = [addTagId];
  if (v.centerId) patch.centerIds = [v.centerId];
  if (v.modelId) patch.hardwareModelId = v.modelId;
  if (v.projectId) patch.projectId = v.projectId === 'none' ? null : v.projectId;
  if (v.description.trim()) patch.description = v.description.trim();
  return patch;
}
