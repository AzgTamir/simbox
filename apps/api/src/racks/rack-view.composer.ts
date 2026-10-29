import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type RackViewDto, type RackViewItem, type RackSpaceView, type SimsUser } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { isMember } from '../access/role.util';
import { findIn } from '../core/chunked';
import { type RackOccupant, RackContentsLoader } from '../core/rack-contents.loader';
import { toSummaryView } from '../core/viewable.util';
import { type Rack, RackSlotOwnership } from '../database/entities';
import { toElevationDto, toRackDto } from '../database/mappers';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';

/** Builds rack views for one rack or a whole room in a fixed number of queries and SIMS calls. */
@Injectable()
export class RackViewComposer {
  constructor(
    private readonly contents: RackContentsLoader,
    @InjectRepository(RackSlotOwnership) private readonly spaces: Repository<RackSlotOwnership>,
    private readonly kinds: ObjectKindRegistry,
  ) {}

  async compose(user: SimsUser, racks: Rack[]): Promise<RackViewDto[]> {
    const ids = racks.map((r) => r.id);
    const [contents, spaces] = await Promise.all([this.contents.load(ids), findIn(this.spaces, 'rackId', ids)]);
    return racks.map((rack) =>
      this.view(
        user,
        rack,
        contents.get(rack.id) ?? [],
        spaces.filter((s) => s.rackId === rack.id),
      ),
    );
  }

  private view(user: SimsUser, rack: Rack, occupants: RackOccupant[], spaces: RackSlotOwnership[]): RackViewDto {
    return {
      rack: toRackDto(rack, occupants.length),
      items: occupants.map((o) => this.item(o)),
      space: [...spaces].sort((a, b) => b.startU - a.startU).map((s) => this.space(user, s)),
    };
  }

  private item(o: RackOccupant): RackViewItem {
    const visible = o.view.access === 'full';
    return {
      elevation: toElevationDto(o.elevation),
      isFullDepth: o.isFullDepth,
      connectionCount: visible ? this.kinds.connectionCount(o.view.data as never) : 0,
      item: toSummaryView(o.view),
    };
  }

  /** Never the project: only whether it's yours. */
  private space(user: SimsUser, s: RackSlotOwnership): RackSpaceView {
    return { id: s.id, startU: s.startU, height: s.height, mine: isMember(user, s.projectId) };
  }
}
