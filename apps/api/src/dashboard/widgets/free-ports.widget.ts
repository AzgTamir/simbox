import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type DeviceItem, ObjectKind, type SwitchItem, type WidgetDto } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { findIn } from '../../core/chunked';
import { ItemLoader } from '../../core/item-loader.service';
import { fullItems } from '../../core/viewable.util';
import { Rack, RackElevation } from '../../database/entities';
import { type DashboardContext, type DashboardWidget } from '../dashboard-widget';
import { bar, share, widget } from '../widget.helpers';

const TITLE = 'Free switch ports';

/** The office switches your devices are plugged into, and the DC switches in the rooms your devices are racked in. */
@Injectable()
export class FreePortsWidget implements DashboardWidget {
  readonly key = 'freePorts';

  constructor(
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
    private readonly loader: ItemLoader,
  ) {}

  async build({ devices, placements }: DashboardContext): Promise<WidgetDto> {
    const roomIds = [...placements.values()].flatMap((p) => (p.room ? [p.room.id] : []));
    const [office, dc] = await Promise.all([this.officeSwitchesUsedBy(devices), this.dcSwitchesIn(roomIds)]);
    const switches = [...office, ...dc].sort((a, b) => a.name.localeCompare(b.name));
    if (!switches.length) return widget(this.key, TITLE, { empty: 'No switches where your devices are.' });

    let free = 0;
    const bars = switches.map((sw) => {
      const used = sw.ports.filter((p) => p.link).length;
      free += sw.ports.length - used;
      return bar(sw.name, `${sw.ports.length - used} free`, share(used, sw.ports.length));
    });
    return widget(this.key, TITLE, {
      hint: 'Office switches your devices use, and DC switches in the rooms your devices are in.',
      big: { value: free, unit: 'ports' },
      bars,
    });
  }

  private async officeSwitchesUsedBy(devices: DeviceItem[]): Promise<SwitchItem[]> {
    const ids = devices.flatMap((d) =>
      d.ports.flatMap((p) => (p.switchPort?.switchKind === ObjectKind.OfficeSwitch ? [p.switchPort.switchId] : [])),
    );
    if (!ids.length) return [];
    const views = await this.loader.many([...new Set(ids)].map((id) => ({ kind: ObjectKind.OfficeSwitch, id })));
    return fullItems(views.values()) as SwitchItem[];
  }

  private async dcSwitchesIn(roomIds: string[]): Promise<SwitchItem[]> {
    if (!roomIds.length) return [];
    const racks = await findIn(this.racks, 'roomId', [...new Set(roomIds)]);
    const dcRows = (
      await findIn(
        this.elevations,
        'rackId',
        racks.map((r) => r.id),
      )
    ).filter((e) => e.objectKind === ObjectKind.DcSwitch);
    const views = await this.loader.many(dcRows.map((e) => ({ kind: e.objectKind, id: e.objectId })));
    return fullItems(views.values()) as SwitchItem[];
  }
}
