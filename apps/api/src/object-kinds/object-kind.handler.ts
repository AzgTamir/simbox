import { type Item, type ObjectKind, type SimsUser } from '@simbox/contracts';

/** Points at one SIMS item. */
export interface ItemRef {
  kind: ObjectKind;
  id: string;
}

export type ItemOf<K extends ObjectKind> = Extract<Item, { kind: K }>;

/**
 * Everything SimBox needs to know about one kind of item. To add a kind: add it to ObjectKind,
 * write one handler file in kinds/, and list it in kinds/index.ts.
 */
export interface ObjectKindHandler<K extends ObjectKind = ObjectKind> {
  readonly kind: K;
  /** May get a RackElevation row. Office switches never go in a rack. */
  readonly rackable: boolean;
  /** Height when the item has no hardware model. */
  readonly defaultHeight: number;
  /** SimBox's pre-check; SIMS decides for real. */
  canEdit(user: SimsUser, item: ItemOf<K>): boolean;
  /** Cables, power and serial links, counted from the item's own links. */
  connectionCount(item: ItemOf<K>): number;
  /** The items at the other end of those links. */
  farEnds(item: ItemOf<K>): ItemRef[];
}
