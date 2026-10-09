import { Injectable } from '@nestjs/common';
import {
  type OfficeSwitchCardDto,
  type OfficeSwitchItem,
  type OfficeSwitchPortRow,
  type Item,
  type Viewable,
  ObjectKind,
  type SimsUser,
  summarize,
} from '@simbox/contracts';
import { ItemLoader } from '../core/item-loader.service';
import { toSummaryView } from '../core/viewable.util';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';

/** The room page's office switch cards: each switch with what is plugged into it. */
@Injectable()
export class OfficeSwitchCardBuilder {
  constructor(
    private readonly loader: ItemLoader,
    private readonly kinds: ObjectKindRegistry,
  ) {}

  async build(user: SimsUser, switches: OfficeSwitchItem[]): Promise<OfficeSwitchCardDto[]> {
    const deviceIds = switches.flatMap((sw) => sw.ports.flatMap((p) => (p.link ? [p.link.deviceId] : [])));
    const devices = await this.loader.many(deviceIds.map((id) => ({ kind: ObjectKind.Device, id })));
    return [...switches]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((sw) => ({
        switch: { ...summarize(sw), ip: sw.ip, portCount: sw.ports.length },
        canEdit: this.kinds.canEdit(user, sw),
        connected: this.rows(sw, devices),
      }));
  }

  private rows(sw: OfficeSwitchItem, devices: Map<string, Viewable<Item>>): OfficeSwitchPortRow[] {
    return sw.ports.flatMap((port) => {
      const device = port.link ? devices.get(port.link.deviceId) : undefined;
      if (!port.link || !device) return [];
      return [
        {
          portNumber: port.portNumber,
          device: toSummaryView(device),
          devicePortName: portName(device, port.link.devicePortNumber),
        },
      ];
    });
  }
}

/** Null for hidden devices: their port names are theirs to keep. */
function portName(device: Viewable<Item>, portNumber: number | null): string | null {
  if (device.access !== 'full' || device.data.kind !== ObjectKind.Device || portNumber === null) return null;
  return device.data.ports.find((p) => p.portNumber === portNumber)?.name ?? null;
}
