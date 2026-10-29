import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type RackDto, type RackViewDto, type SimsUser } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { Errors } from '../common/errors';
import { countBy } from '../core/counts';
import { Rack, RackElevation } from '../database/entities';
import { toRackDto } from '../database/mappers';
import { RackViewComposer } from './rack-view.composer';

/** Racks, read-only: they are set up in SIMS. */
@Injectable()
export class RacksService {
  constructor(
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
    private readonly composer: RackViewComposer,
  ) {}

  async list(roomId?: string): Promise<RackDto[]> {
    const racks = await this.racks.find({ where: roomId ? { roomId } : {}, order: { name: 'ASC' } });
    const counts = await countBy(this.elevations, 'rackId');
    return racks.map((r) => toRackDto(r, counts.get(r.id) ?? 0));
  }

  async view(user: SimsUser, id: string): Promise<RackViewDto> {
    const rack = await this.racks.findOneBy({ id });
    if (!rack) throw Errors.notFound('That rack no longer exists.');
    const [view] = await this.composer.compose(user, [rack]);
    return view;
  }
}
