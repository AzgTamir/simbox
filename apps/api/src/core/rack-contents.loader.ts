import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type Item, type Viewable } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { type HardwareModel, RackElevation } from '../database/entities';
import { findIn } from './chunked';
import { HardwareModelCatalog } from './hardware-model.catalog';
import { ItemLoader } from './item-loader.service';
import { isFullDepthOf } from './item-shape';

/** One racked item with what the rack view and the placement rules need to know about it. */
export interface RackOccupant {
  elevation: RackElevation;
  view: Viewable<Item>;
  model: HardwareModel | null;
  isFullDepth: boolean;
}

/**
 * Loads what is in some racks: one query for the rows, one SIMS call per kind, one query for the models.
 * Rows whose SIMS item no longer exists are skipped.
 */
@Injectable()
export class RackContentsLoader {
  constructor(
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
    private readonly loader: ItemLoader,
    private readonly catalog: HardwareModelCatalog,
  ) {}

  async load(rackIds: string[]): Promise<Map<string, RackOccupant[]>> {
    const result = new Map<string, RackOccupant[]>(rackIds.map((id) => [id, []]));
    const rows = await findIn(this.elevations, 'rackId', rackIds);
    if (!rows.length) return result;

    const views = await this.loader.many(rows.map((e) => ({ kind: e.objectKind, id: e.objectId })));
    const modelIdOf = (v: Viewable<Item> | undefined) => (v?.access === 'full' ? v.data.hardwareModelId : null);
    const models = await this.catalog.byIds([...views.values()].map(modelIdOf));

    for (const elevation of rows) {
      const view = views.get(elevation.objectId);
      if (!view) continue;
      const modelId = modelIdOf(view);
      const model = (modelId && models.get(modelId)) || null;
      result.get(elevation.rackId)?.push({ elevation, view, model, isFullDepth: isFullDepthOf(model) });
    }
    for (const list of result.values())
      list.sort((a, b) => (b.elevation.uPosition ?? 0) - (a.elevation.uPosition ?? 0));
    return result;
  }
}
