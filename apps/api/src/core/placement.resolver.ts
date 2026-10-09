import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  type DevicePort,
  type Item,
  ObjectKind,
  type OfficeSwitchItem,
  Placement,
  type PlacementInfo,
  type Site,
  type SitesApi,
} from '@simbox/contracts';
import { Repository } from 'typeorm';
import { Rack, RackElevation, Room } from '../database/entities';
import { toElevationDto } from '../database/mappers';
import { SIMS } from '../sims-api/sims-api.tokens';
import { byId, findIn } from './chunked';
import { ItemLoader } from './item-loader.service';
import { joinWhere, NOWHERE, rackSpot, switchPortLabel } from './where.label';

type OfficePort = DevicePort & { switchPort: NonNullable<DevicePort['switchPort']> };

/** What the resolver loaded once for a batch of items. */
interface Lookups {
  elevations: Map<string, RackElevation>;
  racks: Map<string, Rack>;
  rooms: Map<string, Room>;
  sites: Map<string, Site>;
  officeSwitches: Map<string, OfficeSwitchItem>;
}

const elevationKey = (kind: ObjectKind, id: string) => `${kind}:${id}`;

/** A device that isn't racked and is plugged into an office switch is an office device. */
const officePortOf = (item: Item): OfficePort | null =>
  item.kind === ObjectKind.Device
    ? ((item.ports.find((p) => p.switchPort?.switchKind === ObjectKind.OfficeSwitch) as OfficePort | undefined) ?? null)
    : null;

/**
 * Works out where items are (racked / office / floating / room / unplaced) and the "where" text,
 * for many items at once with a fixed number of queries.
 */
@Injectable()
export class PlacementResolver {
  constructor(
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @InjectRepository(Room) private readonly rooms: Repository<Room>,
    @Inject(SIMS.Sites) private readonly sites: SitesApi,
    private readonly loader: ItemLoader,
  ) {}

  async one(item: Item): Promise<PlacementInfo> {
    return (await this.many([item])).get(item.id)!;
  }

  async many(items: Item[]): Promise<Map<string, PlacementInfo>> {
    if (!items.length) return new Map();
    const lookups = await this.load(items);
    return new Map(items.map((item) => [item.id, this.place(item, lookups)]));
  }

  private async load(items: Item[]): Promise<Lookups> {
    const wanted = new Set(items.map((i) => elevationKey(i.kind, i.id)));
    const elevationRows = await findIn(
      this.elevations,
      'objectId',
      items.map((i) => i.id),
    );
    const elevations = new Map(
      elevationRows.filter((e) => wanted.has(elevationKey(e.objectKind, e.objectId))).map((e) => [e.objectId, e]),
    );
    const officeSwitches = await this.officeSwitchesFor(items, elevations);
    const racks = byId(
      await findIn(
        this.racks,
        'id',
        [...elevations.values()].map((e) => e.rackId),
      ),
    );
    const roomIds = [
      ...[...racks.values()].map((r) => r.roomId),
      ...[...officeSwitches.values()].flatMap((s) => (s.roomId ? [s.roomId] : [])),
    ];
    const rooms = byId(await findIn(this.rooms, 'id', roomIds));
    const sites = rooms.size ? byId(await this.sites.list()) : new Map<string, Site>();
    return { elevations, racks, rooms, sites, officeSwitches };
  }

  /** The office switches in the batch, plus the ones unracked devices are plugged into. */
  private async officeSwitchesFor(items: Item[], elevations: Map<string, RackElevation>) {
    const known = new Map<string, OfficeSwitchItem>();
    for (const item of items) if (item.kind === ObjectKind.OfficeSwitch) known.set(item.id, item);
    const missing = items
      .filter((i) => !elevations.has(i.id))
      .flatMap((i) => officePortOf(i)?.switchPort.switchId ?? [])
      .filter((id) => !known.has(id));
    const fetched = await this.loader.many(missing.map((id) => ({ kind: ObjectKind.OfficeSwitch, id })));
    for (const v of fetched.values()) if (v.access === 'full') known.set(v.data.id, v.data as OfficeSwitchItem);
    return known;
  }

  private place(item: Item, l: Lookups): PlacementInfo {
    const elevation = l.elevations.get(item.id);
    if (elevation) {
      const rack = l.racks.get(elevation.rackId);
      const where = this.where(rack?.roomId, l);
      return {
        placement: Placement.Racked,
        ...where,
        rack: rack ? { id: rack.id, name: rack.name } : null,
        elevation: toElevationDto(elevation),
        where: joinWhere(where.site?.name, where.room?.name, rack?.name, rackSpot(elevation)),
      };
    }
    if (item.kind === ObjectKind.OfficeSwitch) {
      const where = this.where(item.roomId, l);
      return this.info(Placement.Room, where, joinWhere(where.site?.name, where.room?.name));
    }
    if (item.kind !== ObjectKind.Device) return this.info(Placement.Unplaced, this.where(null, l), NOWHERE);

    const port = officePortOf(item);
    if (!port) return this.info(Placement.Floating, this.where(null, l), NOWHERE);
    const sw = l.officeSwitches.get(port.switchPort.switchId);
    const where = this.where(sw?.roomId, l);
    const spot = sw ? switchPortLabel(sw.name, port.switchPort.portNumber) : null;
    return this.info(Placement.Office, where, joinWhere(where.site?.name, where.room?.name, spot));
  }

  private where(roomId: string | null | undefined, l: Lookups): Pick<PlacementInfo, 'site' | 'room'> {
    const room = roomId ? l.rooms.get(roomId) : undefined;
    if (!room) return { site: null, room: null };
    const site = l.sites.get(room.siteId);
    return {
      site: site ? { id: site.id, name: site.name } : null,
      room: { id: room.id, name: room.name, roomType: room.roomType },
    };
  }

  private info(placement: Placement, where: Pick<PlacementInfo, 'site' | 'room'>, text: string): PlacementInfo {
    return { placement, ...where, rack: null, elevation: null, where: text };
  }
}
