import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type RoomDto, type RoomViewDto, type SimsUser } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { Errors } from '../common/errors';
import { countBy } from '../core/counts';
import { Rack, Room } from '../database/entities';
import { toRoomDto } from '../database/mappers';
import { RoomViewComposer } from './room-view.composer';

/** Rooms, read-only: they are set up in SIMS. */
@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room) private readonly rooms: Repository<Room>,
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    private readonly composer: RoomViewComposer,
  ) {}

  async list(siteId?: string): Promise<RoomDto[]> {
    const rooms = await this.rooms.find({ where: siteId ? { siteId } : {}, order: { name: 'ASC' } });
    const counts = await countBy(this.racks, 'roomId');
    return rooms.map((r) => toRoomDto(r, counts.get(r.id) ?? 0));
  }

  async view(user: SimsUser, id: string): Promise<RoomViewDto> {
    const room = await this.rooms.findOneBy({ id });
    if (!room) throw Errors.notFound('That room no longer exists.');
    return this.composer.compose(user, room);
  }
}
