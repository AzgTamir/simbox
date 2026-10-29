import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type RackSpaceDto, type SimsUser } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { assertCanReadLabSetup } from '../access/read-access';
import { RackSlotOwnership } from '../database/entities';
import { toRackSpaceDto } from '../database/mappers';

/** Lab setup, read-only: which project owns which U. The only place the owning project is ever shown. */
@Injectable()
export class RackSpaceService {
  constructor(@InjectRepository(RackSlotOwnership) private readonly spaces: Repository<RackSlotOwnership>) {}

  async list(user: SimsUser): Promise<RackSpaceDto[]> {
    assertCanReadLabSetup(user);
    const rows = await this.spaces.find({ order: { rackId: 'ASC', startU: 'DESC' } });
    return rows.map(toRackSpaceDto);
  }
}
