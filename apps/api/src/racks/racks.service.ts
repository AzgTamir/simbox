import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type RackDto, type RackViewDto, SimBoxMessages, type SimsUser, topU } from '@simbox/contracts';
import { DataSource, Repository } from 'typeorm';
import { CreationPolicy } from '../access/creation.policy';
import { Errors } from '../common/errors';
import { countBy } from '../core/counts';
import { Rack, RackElevation, RackSlotOwnership, Room } from '../database/entities';
import { toRackDto } from '../database/mappers';
import { type CreateRackBody, type UpdateRackBody } from './dto/rack.body';
import { RackViewComposer } from './rack-view.composer';

const DEFAULT_RACK_U = 42;
const rackGone = () => Errors.notFound('That rack no longer exists.');

@Injectable()
export class RacksService {
  constructor(
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @InjectRepository(Room) private readonly rooms: Repository<Room>,
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
    @InjectRepository(RackSlotOwnership) private readonly spaces: Repository<RackSlotOwnership>,
    private readonly dataSource: DataSource,
    private readonly policy: CreationPolicy,
    private readonly composer: RackViewComposer,
  ) {}

  async list(roomId?: string): Promise<RackDto[]> {
    const racks = await this.racks.find({ where: roomId ? { roomId } : {}, order: { name: 'ASC' } });
    const counts = await countBy(this.elevations, 'rackId');
    return racks.map((r) => toRackDto(r, counts.get(r.id) ?? 0));
  }

  async get(id: string): Promise<Rack> {
    const rack = await this.racks.findOneBy({ id });
    if (!rack) throw rackGone();
    return rack;
  }

  async view(user: SimsUser, id: string): Promise<RackViewDto> {
    const [view] = await this.composer.compose(user, [await this.get(id)]);
    return view;
  }

  async create(user: SimsUser, body: CreateRackBody): Promise<RackDto> {
    this.policy.assert(user, 'rack');
    const room = await this.rooms.findOneBy({ id: body.roomId });
    if (!room) throw Errors.notFound('That room no longer exists.');
    this.policy.assertHolds('rack', room.roomType);
    const rack = await this.racks.save(
      this.racks.create({
        id: randomUUID(),
        name: body.name.trim(),
        roomId: room.id,
        uHeight: body.uHeight ?? DEFAULT_RACK_U,
        description: body.description?.trim() || null,
      }),
    );
    return toRackDto(rack, 0);
  }

  async update(user: SimsUser, id: string, body: UpdateRackBody): Promise<RackDto> {
    this.policy.assert(user, 'rack');
    const rack = await this.get(id);
    if (body.uHeight !== undefined && body.uHeight < rack.uHeight) await this.assertFits(rack.id, body.uHeight);
    if (body.name !== undefined) rack.name = body.name.trim();
    if (body.uHeight !== undefined) rack.uHeight = body.uHeight;
    if (body.description !== undefined) rack.description = body.description?.trim() || null;
    await this.racks.save(rack);
    return toRackDto(rack, await this.elevations.countBy({ rackId: id }));
  }

  /** Only empty racks go. Their rack space goes with them. */
  async remove(user: SimsUser, id: string): Promise<void> {
    this.policy.assert(user, 'rack');
    await this.get(id);
    if (await this.elevations.countBy({ rackId: id })) throw Errors.notEmpty(SimBoxMessages.rackNotEmpty);
    await this.dataSource.transaction(async (tx) => {
      await tx.delete(RackSlotOwnership, { rackId: id });
      await tx.delete(Rack, { id });
    });
  }

  /** A rack can't shrink below an item or a rack space range. */
  private async assertFits(rackId: string, newHeight: number): Promise<void> {
    const [items, spaces] = await Promise.all([this.elevations.findBy({ rackId }), this.spaces.findBy({ rackId })]);
    const tops = [
      ...items.flatMap((e) => (e.uPosition === null ? [] : [topU(e.uPosition, e.uHeight)])),
      ...spaces.map((s) => topU(s.startU, s.height)),
    ];
    const highest = Math.max(0, ...tops);
    if (highest > newHeight) throw Errors.ruleBlocked(SimBoxMessages.rackTooShort(highest));
  }
}
