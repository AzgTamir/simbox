import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  type Item,
  type PlaceItemRequest,
  type RackElevationDto,
  type SimsUser,
  SimBoxMessages,
  type Viewable,
} from '@simbox/contracts';
import { Repository } from 'typeorm';
import { ApiException } from '../common/api-exception';
import { Errors } from '../common/errors';
import { ItemLoader } from '../core/item-loader.service';
import { RackElevation } from '../database/entities';
import { toElevationDto } from '../database/mappers';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';
import { type MoveItemBody } from './dto/placement.body';
import { type PlacementContext, type PlacementSpot } from './placement-context';
import { PlacementContextBuilder } from './placement-context.builder';
import { assertFaceFits, spotOf } from './placement-spot';
import { firstFailure } from './rules';

/** Put in a rack, move, take out. Every change runs the placement rules and the optimistic lock. */
@Injectable()
export class RackElevationsService {
  constructor(
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
    private readonly loader: ItemLoader,
    private readonly contexts: PlacementContextBuilder,
    private readonly kinds: ObjectKindRegistry,
  ) {}

  /** Runs the rules for putting `item` at `to`. Also used before creating an item that is placed right away. */
  async assertCanPlace(
    user: SimsUser,
    item: Viewable<Item>,
    to: PlacementSpot,
    requestedHeight?: number,
  ): Promise<PlacementContext> {
    if (!this.kinds.get(item.data.kind).rackable) throw Errors.ruleBlocked(SimBoxMessages.notAllowed);
    const ctx = await this.contexts.build({ user, item, from: null, to, requestedHeight });
    this.assertRules(ctx);
    return ctx;
  }

  async place(user: SimsUser, body: PlaceItemRequest): Promise<RackElevationDto> {
    if (await this.elevations.existsBy({ objectKind: body.objectKind, objectId: body.objectId })) {
      throw Errors.versionConflict();
    }
    const item = await this.loader.viewable(body.objectKind, body.objectId);
    const to = spotOf(body.rackId, body.uPosition, body.face);
    const ctx = await this.assertCanPlace(user, item, to, body.uHeight);
    const row = this.elevations.create({
      id: randomUUID(),
      rackId: to.rackId,
      objectKind: body.objectKind,
      objectId: body.objectId,
      uPosition: to.uPosition,
      uHeight: ctx.height,
      face: to.face,
      version: 1,
    });
    try {
      await this.elevations.insert(row);
    } catch (error) {
      // Someone racked it a moment ago (unique objectKind + objectId).
      if (await this.elevations.existsBy({ objectKind: body.objectKind, objectId: body.objectId })) {
        throw Errors.versionConflict();
      }
      throw error;
    }
    return toElevationDto(row);
  }

  async move(user: SimsUser, id: string, body: MoveItemBody): Promise<RackElevationDto> {
    const current = await this.current(id, body.version);
    const item = await this.loader.viewable(current.objectKind, current.objectId);
    const to = spotOf(body.rackId, body.uPosition, body.face);
    this.assertRules(await this.contexts.build({ user, item, from: current, to }));

    const next = { rackId: to.rackId, uPosition: to.uPosition, face: to.face, version: current.version + 1 };
    const result = await this.elevations.update({ id, version: current.version }, next);
    if (!result.affected) throw Errors.versionConflict();
    return toElevationDto({ ...current, ...next });
  }

  /** Take out of the rack. When SIMS no longer has the item, the stale row just goes. */
  async remove(user: SimsUser, id: string, version: number): Promise<void> {
    const current = await this.current(id, version);
    const item = await this.loader.viewable(current.objectKind, current.objectId).catch((error: unknown) => {
      if (error instanceof ApiException && error.getStatus() === 404) return null;
      throw error;
    });
    if (item) this.assertRules(await this.contexts.build({ user, item, from: current, to: null }));

    const result = await this.elevations.delete({ id, version });
    if (!result.affected) throw Errors.versionConflict();
  }

  private async current(id: string, version: number): Promise<RackElevation> {
    const row = await this.elevations.findOneBy({ id });
    if (!row) throw Errors.notFound();
    if (row.version !== version) throw Errors.versionConflict();
    return row;
  }

  private assertRules(ctx: PlacementContext): void {
    assertFaceFits(ctx.to, ctx.height);
    const failure = firstFailure(ctx);
    if (failure) throw Errors.ruleBlocked(failure.message);
  }
}
