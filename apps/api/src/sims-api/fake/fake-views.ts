import { type Item, type Ref, type RestrictedItem, type SimsUser, type Viewable } from '@simbox/contracts';
import { isVisible } from './fake-access';
import { centerIdsOf, ownerOf, tagIdsOf } from './fake-item-fields';
import { type FakeSimsData } from './fake-sims-data';
import { copy } from './fake-util';

const refsOf = (ids: string[], list: Ref[]): Ref[] =>
  ids.map((id) => list.find((r) => r.id === id)).filter((r): r is Ref => !!r);

/** What a caller who can't see the item gets: no name, ports, IPs or annotations. */
export const restrictedView = (item: Item, data: FakeSimsData): RestrictedItem => ({
  id: item.id,
  kind: item.kind,
  owner: ownerOf(item),
  centers: refsOf(centerIdsOf(item), data.centers),
  tags: refsOf(
    tagIdsOf(item).filter((id) => data.allowedRestrictedTagIds.includes(id)),
    data.tags,
  ),
});

export const viewOf = (u: SimsUser, item: Item, data: FakeSimsData): Viewable<Item> =>
  isVisible(u, item)
    ? { access: 'full', data: copy(item) }
    : { access: 'restricted', data: restrictedView(item, data) };
