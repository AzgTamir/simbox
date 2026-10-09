import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { fitsRack, overlaps, type RackSpaceDto, RuleMessages, type SimsUser } from '@simbox/contracts';
import { Not, Repository } from 'typeorm';
import { CreationPolicy } from '../access/creation.policy';
import { definedOnly } from '../common/defined';
import { Errors } from '../common/errors';
import { Rack, RackSlotOwnership } from '../database/entities';
import { toRackSpaceDto } from '../database/mappers';
import { type CreateRackSpaceBody, type UpdateRackSpaceBody } from './dto/rack-space.body';

/** Lab setup: which project owns which U. The only place the owning project is ever shown. */
@Injectable()
export class RackSpaceService {
  constructor(
    @InjectRepository(RackSlotOwnership) private readonly spaces: Repository<RackSlotOwnership>,
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    private readonly policy: CreationPolicy,
  ) {}

  async list(user: SimsUser): Promise<RackSpaceDto[]> {
    this.policy.assert(user, 'rackSpace');
    const rows = await this.spaces.find({ order: { rackId: 'ASC', startU: 'DESC' } });
    return rows.map(toRackSpaceDto);
  }

  async create(user: SimsUser, body: CreateRackSpaceBody): Promise<RackSpaceDto> {
    this.policy.assert(user, 'rackSpace');
    const row = this.spaces.create({ id: randomUUID(), ...definedOnly(body), note: body.note?.trim() || null });
    await this.assertPlaceable(row);
    await this.spaces.insert(row);
    return toRackSpaceDto(row);
  }

  async update(user: SimsUser, id: string, body: UpdateRackSpaceBody): Promise<RackSpaceDto> {
    this.policy.assert(user, 'rackSpace');
    const row = await this.get(id);
    Object.assign(row, definedOnly({ ...body, note: body.note === undefined ? undefined : body.note?.trim() || null }));
    await this.assertPlaceable(row);
    await this.spaces.save(row);
    return toRackSpaceDto(row);
  }

  async remove(user: SimsUser, id: string): Promise<void> {
    this.policy.assert(user, 'rackSpace');
    await this.get(id);
    await this.spaces.delete({ id });
  }

  private async get(id: string): Promise<RackSlotOwnership> {
    const row = await this.spaces.findOneBy({ id });
    if (!row) throw Errors.notFound();
    return row;
  }

  /** Inside the rack, and not over space that is already owned. */
  private async assertPlaceable(row: RackSlotOwnership): Promise<void> {
    const rack = await this.racks.findOneBy({ id: row.rackId });
    if (!rack) throw Errors.notFound('That rack no longer exists.');
    if (!fitsRack(row.startU, row.height, rack.uHeight)) {
      throw Errors.invalid('height', RuleMessages.doesntFit(row.height, rack.name, rack.uHeight));
    }
    const others = await this.spaces.findBy({ rackId: row.rackId, id: Not(row.id) });
    if (others.some((s) => overlaps(s.startU, s.height, row.startU, row.height))) throw Errors.spaceOverlaps();
  }
}
