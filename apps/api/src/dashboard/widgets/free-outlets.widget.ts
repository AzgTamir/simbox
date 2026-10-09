import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ObjectKind, type PduItem, type WidgetDto } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { findIn } from '../../core/chunked';
import { ItemLoader } from '../../core/item-loader.service';
import { fullItems } from '../../core/viewable.util';
import { RackElevation } from '../../database/entities';
import { type DashboardContext, type DashboardWidget } from '../dashboard-widget';
import { bar, share, widget } from '../widget.helpers';

const TITLE = 'Free PDU outlets';

/** PDUs in the racks your devices are in. */
@Injectable()
export class FreeOutletsWidget implements DashboardWidget {
  readonly key = 'freeOutlets';

  constructor(
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
    private readonly loader: ItemLoader,
  ) {}

  async build({ placements }: DashboardContext): Promise<WidgetDto> {
    const rackIds = [...placements.values()].flatMap((p) => (p.rack ? [p.rack.id] : []));
    const rows = (await findIn(this.elevations, 'rackId', rackIds)).filter((e) => e.objectKind === ObjectKind.Pdu);
    const views = await this.loader.many(rows.map((e) => ({ kind: e.objectKind, id: e.objectId })));
    const pdus = (fullItems(views.values()) as PduItem[]).sort((a, b) => a.name.localeCompare(b.name));
    if (!pdus.length) return widget(this.key, TITLE, { empty: 'No PDUs in the racks your devices are in.' });

    let free = 0;
    const bars = pdus.map((pdu) => {
      const used = pdu.outlets.filter((o) => o.deviceId).length;
      free += pdu.outlets.length - used;
      return bar(pdu.name, `${pdu.outlets.length - used} free`, share(used, pdu.outlets.length));
    });
    return widget(this.key, TITLE, {
      hint: 'PDUs in the racks your devices are in.',
      big: { value: free, unit: 'outlets' },
      bars,
    });
  }
}
