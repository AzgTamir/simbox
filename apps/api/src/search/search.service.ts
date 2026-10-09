import { Inject, Injectable } from '@nestjs/common';
import {
  type Item,
  type PlacementInfo,
  type SearchApi,
  type SearchFilters,
  type SearchResultDto,
  type SearchRowDto,
  type SimsUser,
} from '@simbox/contracts';
import { networkIdsOf, projectIdOf, tagIdsOf } from '../core/item-fields';
import { PlacementResolver } from '../core/placement.resolver';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';
import { SIMS } from '../sims-api/sims-api.tokens';
import { matchesSimBoxFilters } from './simbox-filters';

/** SIMS returns at most this many items per search; SimBox then filters by site, room, placement and links. */
export const SEARCH_PAGE_SIZE = 500;

/** SIMS searches what you may see (never hidden items); SimBox adds where things are. */
@Injectable()
export class SearchService {
  constructor(
    @Inject(SIMS.Search) private readonly sims: SearchApi,
    private readonly placements: PlacementResolver,
    private readonly kinds: ObjectKindRegistry,
  ) {}

  async search(user: SimsUser, f: SearchFilters): Promise<SearchResultDto> {
    const page = await this.sims.search({
      q: f.q?.trim() || undefined,
      projectId: f.project || undefined,
      centerId: f.center || undefined,
      tagId: f.tag || undefined,
      networkId: f.network || undefined,
      kind: f.kind,
      hardwareModelId: f.model || undefined,
      page: 1,
      pageSize: SEARCH_PAGE_SIZE,
    });
    const placements = await this.placements.many(page.items);
    const rows = page.items.flatMap((item) => {
      const placement = placements.get(item.id)!;
      const count = this.kinds.connectionCount(item);
      return matchesSimBoxFilters(f, placement, count) ? [this.row(user, item, placement, count)] : [];
    });
    return { rows, total: rows.length };
  }

  private row(user: SimsUser, item: Item, placement: PlacementInfo, connectionCount: number): SearchRowDto {
    return {
      id: item.id,
      kind: item.kind,
      name: item.name,
      hardwareModelId: item.hardwareModelId,
      projectId: projectIdOf(item),
      placement: placement.placement,
      where: placement.where,
      networkIds: networkIdsOf(item),
      tagIds: tagIdsOf(item),
      connectionCount,
      canEdit: this.kinds.canEdit(user, item),
    };
  }
}
