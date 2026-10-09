import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  type ConnectOptionsDto,
  type ConnectOptionSwitch,
  type DeviceItem,
  ObjectKind,
  type OfficeSwitchesApi,
  type OfficeSwitchItem,
  Placement,
  PortType,
  type SimsUser,
  type SwitchItem,
} from '@simbox/contracts';
import { Repository } from 'typeorm';
import { CreationPolicy } from '../access/creation.policy';
import { Errors } from '../common/errors';
import { byId, findIn } from '../core/chunked';
import { ItemLoader } from '../core/item-loader.service';
import { PlacementResolver } from '../core/placement.resolver';
import { fullItems } from '../core/viewable.util';
import { Rack, RackElevation, Room } from '../database/entities';
import { ItemEditCheck } from '../items/item-edit.check';
import { SIMS } from '../sims-api/sims-api.tokens';

const NOTE_FLOATING = 'Floating devices can only connect to an office switch. This makes it an office device.';
const NOTE_SAME_ROOM = 'Only switches in the same room are listed.';

/**
 * Which switch ports a device may be cabled to. A floating device: any office switch.
 * Anything else: switches in its own room (office switches there, DC switches racked there).
 */
@Injectable()
export class ConnectOptionsService {
  constructor(
    @InjectRepository(Room) private readonly rooms: Repository<Room>,
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
    @Inject(SIMS.OfficeSwitches) private readonly officeSwitches: OfficeSwitchesApi,
    private readonly loader: ItemLoader,
    private readonly placements: PlacementResolver,
    private readonly policy: CreationPolicy,
    private readonly check: ItemEditCheck,
  ) {}

  /** For the connect form: you must be able to change the device, and the port must exist. */
  async forPort(user: SimsUser, deviceId: string, portNumber: number): Promise<ConnectOptionsDto> {
    const device = await this.loader.full(ObjectKind.Device, deviceId);
    this.check.assertCanEdit(user, device);
    if (!device.ports.some((p) => p.portNumber === portNumber))
      throw Errors.invalid('port', 'That port no longer exists.');
    return this.forDevice(device);
  }

  async forDevice(device: DeviceItem): Promise<ConnectOptionsDto> {
    const placement = await this.placements.one(device);
    if (placement.placement === Placement.Floating) {
      const rooms = (await this.rooms.find()).filter((r) => this.policy.holds('officeSwitch', r.roomType));
      return { switches: await this.officeSwitchOptions(rooms), note: NOTE_FLOATING };
    }
    const room = placement.room ? await this.rooms.findOneBy({ id: placement.room.id }) : null;
    if (!room) return { switches: [], note: NOTE_SAME_ROOM };
    const [office, dc] = await Promise.all([
      this.policy.holds('officeSwitch', room.roomType) ? this.officeSwitchOptions([room]) : Promise.resolve([]),
      this.dcSwitchOptions(room),
    ]);
    return { switches: [...office, ...dc], note: NOTE_SAME_ROOM };
  }

  private async officeSwitchOptions(rooms: Room[]): Promise<ConnectOptionSwitch[]> {
    const names = byId(rooms);
    const lists = await Promise.all(rooms.map((r) => this.officeSwitches.listByRoom(r.id)));
    return lists
      .flat()
      .map((sw: OfficeSwitchItem) => option(sw, sw.roomId ? (names.get(sw.roomId)?.name ?? null) : null));
  }

  /** DC switches racked in this room's racks. */
  private async dcSwitchOptions(room: Room): Promise<ConnectOptionSwitch[]> {
    const racks = await this.racks.findBy({ roomId: room.id });
    if (!racks.length) return [];
    const rows = (
      await findIn(
        this.elevations,
        'rackId',
        racks.map((r) => r.id),
      )
    ).filter((e) => e.objectKind === ObjectKind.DcSwitch);
    const views = await this.loader.many(rows.map((e) => ({ kind: e.objectKind, id: e.objectId })));
    return fullItems(views.values()).map((sw) => option(sw as SwitchItem, room.name));
  }
}

const option = (sw: SwitchItem, roomName: string | null): ConnectOptionSwitch => ({
  id: sw.id,
  kind: sw.kind as ConnectOptionSwitch['kind'],
  name: sw.name,
  roomName,
  freePorts: sw.ports
    .filter((p) => !p.link && p.type !== PortType.Serial)
    .map((p) => ({ portNumber: p.portNumber, type: p.type })),
});

/** A link is allowed when it uses a free port the connect form would offer. */
export const isOffered = (options: ConnectOptionsDto, switchId: string, portNumber: number): boolean =>
  options.switches.some((s) => s.id === switchId && s.freePorts.some((p) => p.portNumber === portNumber));
