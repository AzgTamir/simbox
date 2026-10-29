import { Injectable } from '@nestjs/common';
import { type Item, type ItemsApi, type ObjectKind, type PublicKind, type Viewable } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** ItemsApi against your API (SIMS). */
@Injectable()
export class SimsItemsClient implements ItemsApi {
  /**
   * Sends: kind (ObjectKind: device | officeSwitch | dcSwitch | serialSwitch | pdu) and ids: string[].
   *   JWT: forward RequestContext.token().
   * Expects: Viewable<Item>[] in the same order as ids; ids that don't exist are left out. Each entry is either
   *   { access: 'full', data: Item } when the caller may see it (shapes in packages/contracts/src/items), or
   *   { access: 'restricted', data: RestrictedItem { id, kind, owner: Creator | null, centers: Ref[],
   *     tags: Ref[] (only tags on the allowed list) } } when SIMS hides it from this caller.
   */
  async getByIds(kind: ObjectKind, ids: string[]): Promise<Viewable<Item>[]> {
    return SIMS_API_CALL(); // SIMS items by id: full data, or the restricted shape for hidden items
  }

  /**
   * Sends: kind (dcSwitch | serialSwitch | pdu) and ids: string[]. JWT: forward RequestContext.token() (to know the
   *   caller is signed in), but apply NO permission or zone filter: everyone may see lab infrastructure in full.
   * Expects: Item[] (full shapes in packages/contracts/src/items) in the same order as ids; unknown ids left out.
   */
  async getPublicByIds(kind: PublicKind, ids: string[]): Promise<Item[]> {
    return SIMS_API_CALL(); // SIMS infrastructure by id, unfiltered
  }
}
