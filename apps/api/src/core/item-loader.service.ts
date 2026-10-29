import { Inject, Injectable } from '@nestjs/common';
import { isPublicKind, type Item, type ItemsApi, type ObjectKind, type Viewable } from '@simbox/contracts';
import { Errors } from '../common/errors';
import { type ItemOf, type ItemRef } from '../object-kinds/object-kind.handler';
import { SIMS } from '../sims-api/sims-api.tokens';

/**
 * Reads SIMS items by id: one SIMS call per kind, however many ids. The only place SimBox reads items, so the
 * public-kinds rule lives here: DC switches, serial switches and PDUs are always read in full, for everyone.
 */
@Injectable()
export class ItemLoader {
  constructor(@Inject(SIMS.Items) private readonly items: ItemsApi) {}

  /** Full or restricted (never restricted for public kinds). 404 when SIMS doesn't have it. */
  async viewable(kind: ObjectKind, id: string): Promise<Viewable<Item>> {
    const [found] = await this.byIds(kind, [id]);
    if (!found) throw Errors.notFound();
    return found;
  }

  /** The item itself. 403 when it's hidden from you, 404 when it's gone. */
  async full<K extends ObjectKind>(kind: K, id: string): Promise<ItemOf<K>> {
    const found = await this.viewable(kind, id);
    if (found.access !== 'full') throw Errors.restricted();
    return found.data as ItemOf<K>;
  }

  /** Keyed by item id. Missing items are simply absent. */
  async many(refs: ItemRef[]): Promise<Map<string, Viewable<Item>>> {
    const idsByKind = new Map<ObjectKind, Set<string>>();
    for (const ref of refs) {
      if (!idsByKind.has(ref.kind)) idsByKind.set(ref.kind, new Set());
      idsByKind.get(ref.kind)!.add(ref.id);
    }
    const results = await Promise.all(
      [...idsByKind].map(([kind, ids]) => (ids.size ? this.byIds(kind, [...ids]) : Promise.resolve([]))),
    );
    return new Map(results.flat().map((v) => [v.data.id, v]));
  }

  private async byIds(kind: ObjectKind, ids: string[]): Promise<Viewable<Item>[]> {
    if (!isPublicKind(kind)) return this.items.getByIds(kind, ids);
    const items = await this.items.getPublicByIds(kind, ids);
    return items.map((data) => ({ access: 'full', data }));
  }
}
