import { Injectable } from '@nestjs/common';
import { type Item, type ItemsApi, type ObjectKind, type PublicKind, type Viewable } from '@simbox/contracts';
import { FakeSimsStore } from '../fake-sims-store';
import { copy } from '../fake-util';
import { viewOf } from '../fake-views';

@Injectable()
export class FakeItemsApi implements ItemsApi {
  constructor(private readonly store: FakeSimsStore) {}

  /** Same order as ids; hidden items come back restricted; unknown ids are skipped. */
  async getByIds(kind: ObjectKind, ids: string[]): Promise<Viewable<Item>[]> {
    const user = this.store.currentUser();
    return ids.flatMap((id) => {
      const item = this.store.find(kind, id);
      return item ? [viewOf(user, item, this.store.data)] : [];
    });
  }

  /** Infrastructure in full for any signed-in caller: no permission check. */
  async getPublicByIds(kind: PublicKind, ids: string[]): Promise<Item[]> {
    this.store.currentUser();
    return ids.flatMap((id) => {
      const item = this.store.find(kind, id);
      return item ? [copy(item)] : [];
    });
  }
}
