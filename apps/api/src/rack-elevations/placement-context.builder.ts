import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type Item, type SimsUser, type Viewable } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { Errors } from '../common/errors';
import { findIn } from '../core/chunked';
import { HardwareModelCatalog } from '../core/hardware-model.catalog';
import { heightOf, isFullDepthOf } from '../core/item-shape';
import { type RackOccupant, RackContentsLoader } from '../core/rack-contents.loader';
import { Rack, type RackElevation, RackSlotOwnership } from '../database/entities';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';
import { type Occupant, type PlacementContext, type PlacementSpot } from './placement-context';

export interface PlacementInput {
  user: SimsUser;
  item: Viewable<Item>;
  from: RackElevation | null;
  to: PlacementSpot | null;
  /** For items without a hardware model. Defaults to the kind's height. */
  requestedHeight?: number;
}

const toOccupant = (o: RackOccupant): Occupant => ({
  objectId: o.elevation.objectId,
  uPosition: o.elevation.uPosition,
  uHeight: o.elevation.uHeight,
  face: o.elevation.face,
  isFullDepth: o.isFullDepth,
  name: o.view.access === 'full' ? o.view.data.name : null,
});

/** Loads what the placement rules need, in a fixed number of queries. */
@Injectable()
export class PlacementContextBuilder {
  constructor(
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @InjectRepository(RackSlotOwnership) private readonly spaces: Repository<RackSlotOwnership>,
    private readonly contents: RackContentsLoader,
    private readonly catalog: HardwareModelCatalog,
    private readonly kinds: ObjectKindRegistry,
  ) {}

  async build({ user, item, from, to, requestedHeight }: PlacementInput): Promise<PlacementContext> {
    const visible = item.access === 'full' ? item.data : null;
    const handler = this.kinds.get(item.data.kind);
    const rackIds = [...new Set([from?.rackId, to?.rackId].filter((id): id is string => !!id))];
    const [toRack, model, contents, spaces] = await Promise.all([
      to ? this.racks.findOneBy({ id: to.rackId }) : Promise.resolve(null),
      this.catalog.find(visible?.hardwareModelId),
      to ? this.contents.load([to.rackId]) : Promise.resolve(new Map<string, RackOccupant[]>()),
      findIn(this.spaces, 'rackId', rackIds),
    ]);
    if (to && !toRack) throw Errors.notFound('That rack no longer exists.');

    return {
      user,
      item,
      canEdit: visible ? handler.canEdit(user, visible as never) : false,
      connectionCount: visible ? handler.connectionCount(visible as never) : 0,
      isFullDepth: isFullDepthOf(model),
      height: from ? from.uHeight : heightOf(model, requestedHeight ?? handler.defaultHeight),
      from: from ? { rackId: from.rackId, uPosition: from.uPosition, face: from.face, uHeight: from.uHeight } : null,
      to,
      toRack: toRack ? { id: toRack.id, name: toRack.name, uHeight: toRack.uHeight } : null,
      occupants: to ? (contents.get(to.rackId) ?? []).map(toOccupant) : [],
      spaces,
    };
  }
}
