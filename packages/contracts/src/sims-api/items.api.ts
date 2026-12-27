import { type ObjectKind } from '../enums';
import { type Item } from '../items';
import { type PublicKind, type Viewable } from '../viewable';

export interface ItemsApi {
  /** Same order as `ids`. Hidden items come back restricted; ids that don't exist are left out. */
  getByIds(kind: ObjectKind, ids: string[]): Promise<Viewable<Item>[]>;
  /** `PUBLIC_KINDS` in full for every caller, no permission check. Same order as `ids`; unknown ids are left out. */
  getPublicByIds(kind: PublicKind, ids: string[]): Promise<Item[]>;
}
