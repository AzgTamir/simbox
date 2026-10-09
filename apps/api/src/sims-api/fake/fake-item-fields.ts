import { type Item, ObjectKind } from '@simbox/contracts';

/** Fields only some kinds have, read the same way everywhere in the fake. */

export const projectOf = (item: Item): string | null => (item.kind === ObjectKind.Device ? item.projectId : null);

export const ownerOf = (item: Item): string | null => {
  if (item.kind === ObjectKind.Device) return item.creator;
  if (item.kind === ObjectKind.OfficeSwitch) return item.owner;
  return null;
};

export const centerIdsOf = (item: Item): string[] =>
  item.kind === ObjectKind.Device || item.kind === ObjectKind.OfficeSwitch ? item.centerIds : [];

export const tagIdsOf = (item: Item): string[] => ('tagIds' in item ? item.tagIds : []);

export const networkIdsOf = (item: Item): string[] =>
  item.kind === ObjectKind.Device ? item.ports.flatMap((p) => (p.networkId ? [p.networkId] : [])) : [];
