import { type Item, ObjectKind } from '@simbox/contracts';

/** Fields that only some kinds carry, read the same way everywhere. */
export const projectIdOf = (item: Item): string | null => (item.kind === ObjectKind.Device ? item.projectId : null);

export const tagIdsOf = (item: Item): string[] => ('tagIds' in item ? item.tagIds : []);

export const networkIdsOf = (item: Item): string[] =>
  item.kind === ObjectKind.Device ? [...new Set(item.ports.flatMap((p) => (p.networkId ? [p.networkId] : [])))] : [];

/** Description to use for a new item: what the user typed, else the model's default. */
export const descriptionFor = (typed: string | null | undefined, modelDefault: string | null | undefined): string =>
  typed?.trim() || modelDefault || '';
