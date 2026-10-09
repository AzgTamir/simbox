import { Injectable } from '@nestjs/common';
import { type Item, type Page, type SearchApi, type SimsSearchQuery } from '@simbox/contracts';
import { isVisible } from '../fake-access';
import { FakeSimsStore } from '../fake-sims-store';
import { copy } from '../fake-util';
import { matchesSearch } from './search-match';

@Injectable()
export class FakeSearchApi implements SearchApi {
  constructor(private readonly store: FakeSimsStore) {}

  /** Visible items only, sorted by name. `page` starts at 1. */
  async search(q: SimsSearchQuery): Promise<Page<Item>> {
    const user = this.store.currentUser();
    const hits = this.store
      .allItems()
      .filter((item) => isVisible(user, item) && matchesSearch(item, q, this.store.data))
      .sort((a, b) => a.name.localeCompare(b.name));
    const page = Math.max(1, Math.floor(q.page) || 1);
    const pageSize = Math.max(1, Math.floor(q.pageSize) || 1);
    const items = hits.slice((page - 1) * pageSize, page * pageSize);
    return { items: copy(items), total: hits.length, page, pageSize };
  }
}
