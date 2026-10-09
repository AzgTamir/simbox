import { type ObjectKind } from '../enums';
import { type Item } from '../items';
import { type Viewable } from '../viewable';

export interface ItemsApi {
  /** Same order as `ids`. Hidden items come back restricted; ids that don't exist are left out. */
  getByIds(kind: ObjectKind, ids: string[]): Promise<Viewable<Item>[]>;
}
