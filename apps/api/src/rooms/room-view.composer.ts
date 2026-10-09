import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type OfficeSwitchesApi, type RoomViewDto, type SimsUser, type SitesApi } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { CreationPolicy } from '../access/creation.policy';
import { Rack, type Room } from '../database/entities';
import { toRoomDto } from '../database/mappers';
import { RackViewComposer } from '../racks/rack-view.composer';
import { SIMS } from '../sims-api/sims-api.tokens';
import { OfficeSwitchCardBuilder } from './office-switch-card.builder';

/** Everything one room page shows, in one response: its racks and its office switches. */
@Injectable()
export class RoomViewComposer {
  constructor(
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @Inject(SIMS.Sites) private readonly sites: SitesApi,
    @Inject(SIMS.OfficeSwitches) private readonly officeSwitches: OfficeSwitchesApi,
    private readonly rackViews: RackViewComposer,
    private readonly cards: OfficeSwitchCardBuilder,
    private readonly policy: CreationPolicy,
  ) {}

  async compose(user: SimsUser, room: Room): Promise<RoomViewDto> {
    const racks = await this.racks.find({ where: { roomId: room.id }, order: { name: 'ASC' } });
    const holdsSwitches = this.policy.holds('officeSwitch', room.roomType);
    const [rackViews, sites, switches] = await Promise.all([
      this.rackViews.compose(user, racks),
      this.sites.list(),
      holdsSwitches ? this.officeSwitches.listByRoom(room.id) : Promise.resolve([]),
    ]);
    const site = sites.find((s) => s.id === room.siteId) ?? { id: room.siteId, name: '—' };
    return {
      room: toRoomDto(room, racks.length),
      site: { id: site.id, name: site.name },
      racks: rackViews,
      officeSwitches: await this.cards.build(user, switches),
    };
  }
}
