import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type RoomViewDto, type SimsUser, type SitesApi } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { Rack, type Room } from '../database/entities';
import { toRoomDto } from '../database/mappers';
import { RackViewComposer } from '../racks/rack-view.composer';
import { SIMS } from '../sims-api/sims-api.tokens';

/** Everything one room page shows, in one response: its racks. Office switches have their own page. */
@Injectable()
export class RoomViewComposer {
  constructor(
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @Inject(SIMS.Sites) private readonly sites: SitesApi,
    private readonly rackViews: RackViewComposer,
  ) {}

  async compose(user: SimsUser, room: Room): Promise<RoomViewDto> {
    const racks = await this.racks.find({ where: { roomId: room.id }, order: { name: 'ASC' } });
    const [rackViews, sites] = await Promise.all([this.rackViews.compose(user, racks), this.sites.list()]);
    const site = sites.find((s) => s.id === room.siteId) ?? { id: room.siteId, name: '—' };
    return {
      room: toRoomDto(room, racks.length),
      site: { id: site.id, name: site.name },
      racks: rackViews,
    };
  }
}
