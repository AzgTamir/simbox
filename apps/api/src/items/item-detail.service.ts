import { Injectable } from '@nestjs/common';
import {
  type Item,
  type ItemDetailDto,
  type ItemSummary,
  type ObjectKind,
  type SimsUser,
  type Viewable,
} from '@simbox/contracts';
import { HardwareModelCatalog } from '../core/hardware-model.catalog';
import { ItemLoader } from '../core/item-loader.service';
import { PlacementResolver } from '../core/placement.resolver';
import { toSummaryView } from '../core/viewable.util';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';

/** The drawer for one item: the item, where it is, its model and the far ends of its links. */
@Injectable()
export class ItemDetailService {
  constructor(
    private readonly loader: ItemLoader,
    private readonly placements: PlacementResolver,
    private readonly catalog: HardwareModelCatalog,
    private readonly kinds: ObjectKindRegistry,
  ) {}

  async get(user: SimsUser, kind: ObjectKind, id: string): Promise<ItemDetailDto> {
    return this.of(user, await this.loader.full(kind, id));
  }

  async of(user: SimsUser, item: Item): Promise<ItemDetailDto> {
    const handler = this.kinds.get(item.kind);
    const [placement, hardwareModel, related] = await Promise.all([
      this.placements.one(item),
      this.catalog.dto(item.hardwareModelId),
      this.related(item),
    ]);
    return {
      item,
      placement,
      hardwareModel,
      uHeight: placement.elevation?.uHeight ?? hardwareModel?.uHeight ?? handler.defaultHeight,
      isFullDepth: hardwareModel?.isFullDepth ?? true,
      connectionCount: handler.connectionCount(item as never),
      canEdit: handler.canEdit(user, item as never),
      related,
    };
  }

  private async related(item: Item): Promise<Record<string, Viewable<ItemSummary>>> {
    const views = await this.loader.many(this.kinds.farEnds(item));
    return Object.fromEntries([...views].map(([id, v]) => [id, toSummaryView(v)]));
  }
}
