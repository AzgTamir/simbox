import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ObjectKind, type OfficeSwitchesApi, type SwitchItem, type WidgetDto } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { CreationPolicy } from '../../access/creation.policy';
import { findIn } from '../../core/chunked';
import { ItemLoader } from '../../core/item-loader.service';
import { fullItems } from '../../core/viewable.util';
import { Rack, RackElevation, Room } from '../../database/entities';
import { SIMS } from '../../sims-api/sims-api.tokens';
import { type DashboardContext, type DashboardWidget } from '../dashboard-widget';
import { bar, share, widget } from '../widget.helpers';

const TITLE = 'Free switch ports';

/** Office and DC switches in the rooms your devices are in. */
@Injectable()
export class FreePortsWidget implements DashboardWidget {
  readonly key = 'freePorts';

  constructor(
    @InjectRepository(Room) private readonly rooms: Repository<Room>,
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
    @Inject(SIMS.OfficeSwitches) private readonly officeSwitches: OfficeSwitchesApi,
    private readonly loader: ItemLoader,
    private readonly policy: CreationPolicy,
  ) {}

  async build({ placements }: DashboardContext): Promise<WidgetDto> {
    const roomIds = [...placements.values()].flatMap((p) => (p.room ? [p.room.id] : []));
    const switches = roomIds.length ? await this.switchesIn(roomIds) : [];
    if (!switches.length) return widget(this.key, TITLE, { empty: 'No switches where your devices are.' });

    let free = 0;
    const bars = switches.map((sw) => {
      const used = sw.ports.filter((p) => p.link).length;
      free += sw.ports.length - used;
      return bar(sw.name, `${sw.ports.length - used} free`, share(used, sw.ports.length));
    });
    return widget(this.key, TITLE, {
      hint: 'Switches in the rooms your devices are in.',
      big: { value: free, unit: 'ports' },
      bars,
    });
  }

  private async switchesIn(roomIds: string[]): Promise<SwitchItem[]> {
    const rooms = await findIn(this.rooms, 'id', roomIds);
    const officeRooms = rooms.filter((r) => this.policy.holds('officeSwitch', r.roomType));
    const racks = await findIn(
      this.racks,
      'roomId',
      rooms.map((r) => r.id),
    );
    const dcRows = (
      await findIn(
        this.elevations,
        'rackId',
        racks.map((r) => r.id),
      )
    ).filter((e) => e.objectKind === ObjectKind.DcSwitch);
    const [officeLists, dcViews] = await Promise.all([
      Promise.all(officeRooms.map((r) => this.officeSwitches.listByRoom(r.id))),
      this.loader.many(dcRows.map((e) => ({ kind: e.objectKind, id: e.objectId }))),
    ]);
    const all: SwitchItem[] = [...officeLists.flat(), ...(fullItems(dcViews.values()) as SwitchItem[])];
    return all.sort((a, b) => a.name.localeCompare(b.name));
  }
}
