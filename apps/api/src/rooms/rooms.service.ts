import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  type OfficeSwitchesApi,
  type RoomDto,
  type RoomViewDto,
  SimBoxMessages,
  type SimsUser,
  type SitesApi,
} from '@simbox/contracts';
import { Repository } from 'typeorm';
import { CreationPolicy } from '../access/creation.policy';
import { Errors } from '../common/errors';
import { countBy } from '../core/counts';
import { Rack, Room } from '../database/entities';
import { toRoomDto } from '../database/mappers';
import { SIMS } from '../sims-api/sims-api.tokens';
import { type CreateRoomBody, type UpdateRoomBody } from './dto/room.body';
import { RoomViewComposer } from './room-view.composer';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room) private readonly rooms: Repository<Room>,
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @Inject(SIMS.Sites) private readonly sites: SitesApi,
    @Inject(SIMS.OfficeSwitches) private readonly officeSwitches: OfficeSwitchesApi,
    private readonly policy: CreationPolicy,
    private readonly composer: RoomViewComposer,
  ) {}

  async list(siteId?: string): Promise<RoomDto[]> {
    const rooms = await this.rooms.find({ where: siteId ? { siteId } : {}, order: { name: 'ASC' } });
    const counts = await countBy(this.racks, 'roomId');
    return rooms.map((r) => toRoomDto(r, counts.get(r.id) ?? 0));
  }

  async get(id: string): Promise<Room> {
    const room = await this.rooms.findOneBy({ id });
    if (!room) throw Errors.notFound('That room no longer exists.');
    return room;
  }

  async view(user: SimsUser, id: string): Promise<RoomViewDto> {
    return this.composer.compose(user, await this.get(id));
  }

  async create(user: SimsUser, body: CreateRoomBody): Promise<RoomDto> {
    this.policy.assertRoom(user, body.roomType);
    const sites = await this.sites.list();
    if (!sites.some((s) => s.id === body.siteId)) throw Errors.notFound('That site no longer exists.');
    const room = await this.rooms.save(
      this.rooms.create({ id: randomUUID(), name: body.name.trim(), siteId: body.siteId, roomType: body.roomType }),
    );
    return toRoomDto(room, 0);
  }

  async update(user: SimsUser, id: string, body: UpdateRoomBody): Promise<RoomDto> {
    const room = await this.get(id);
    this.policy.assertRoom(user, room.roomType);
    if (body.name !== undefined) room.name = body.name.trim();
    await this.rooms.save(room);
    return toRoomDto(room, await this.racks.countBy({ roomId: id }));
  }

  /** Only empty rooms go: no racks and no office switches. */
  async remove(user: SimsUser, id: string): Promise<void> {
    const room = await this.get(id);
    this.policy.assertRoom(user, room.roomType);
    const hasRacks = (await this.racks.countBy({ roomId: id })) > 0;
    if (hasRacks || (await this.officeSwitches.listByRoom(id)).length)
      throw Errors.notEmpty(SimBoxMessages.roomNotEmpty);
    await this.rooms.delete({ id });
  }
}
