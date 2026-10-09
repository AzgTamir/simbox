import { type Item, type UpdateItemRequest } from '@simbox/contracts';

export interface EditValues {
  name: string;
  description: string;
  /** '' = no project. */
  projectId: string;
  centerIds: string[];
  tagIds: string[];
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** What the edit form shows for an item. Fields an item doesn't have stay empty and are never sent. */
export function editValuesOf(item: Item): EditValues {
  return {
    name: item.name,
    description: item.description,
    projectId: item.kind === 'device' ? (item.projectId ?? '') : '',
    centerIds: 'centerIds' in item ? item.centerIds : [],
    tagIds: 'tagIds' in item ? item.tagIds : [],
  };
}

/** Only the fields that changed, and only fields this kind has. */
export function editPatch(item: Item, v: EditValues): UpdateItemRequest {
  const patch: UpdateItemRequest = {};
  if (v.name !== item.name) patch.name = v.name;
  if (item.kind === 'device') {
    if (v.description !== item.description) patch.description = v.description;
    if ((v.projectId || null) !== item.projectId) patch.projectId = v.projectId || null;
  }
  if ('centerIds' in item && !sameSet(v.centerIds, item.centerIds)) patch.centerIds = v.centerIds;
  if ('tagIds' in item && !sameSet(v.tagIds, item.tagIds)) patch.tagIds = v.tagIds;
  return patch;
}
