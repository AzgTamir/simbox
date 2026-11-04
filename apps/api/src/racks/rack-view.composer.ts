import { Injectable } from '@nestjs/common';
import { type RackViewDto, type RackViewItem } from '@simbox/contracts';
import { type RackOccupant, RackContentsLoader } from '../core/rack-contents.loader';
import { toSummaryView } from '../core/viewable.util';
import { type Rack } from '../database/entities';
import { toElevationDto, toRackDto } from '../database/mappers';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';

/** Builds rack views for one rack or a whole room in a fixed number of queries and SIMS calls. */
@Injectable()
export class RackViewComposer {
  constructor(
    private readonly contents: RackContentsLoader,
    private readonly kinds: ObjectKindRegistry,
  ) {}

  async compose(racks: Rack[]): Promise<RackViewDto[]> {
    const ids = racks.map((r) => r.id);
    const contents = await this.contents.load(ids);
    return racks.map((rack) => this.view(rack, contents.get(rack.id) ?? []));
  }

  private view(rack: Rack, occupants: RackOccupant[]): RackViewDto {
    return {
      rack: toRackDto(rack, occupants.length),
      items: occupants.map((o) => this.item(o)),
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
}
