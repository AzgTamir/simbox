import { Injectable } from '@nestjs/common';
import { type WidgetDto } from '@simbox/contracts';
import { ObjectKindRegistry } from '../../object-kinds/object-kind.registry';
import { type DashboardContext, type DashboardWidget } from '../dashboard-widget';
import { widget } from '../widget.helpers';

const TITLE = 'Unconnected devices';
const HINT = 'No network, power or serial link yet.';

@Injectable()
export class UnconnectedWidget implements DashboardWidget {
  readonly key = 'unconnected';

  constructor(private readonly kinds: ObjectKindRegistry) {}

  build({ devices, placements }: DashboardContext): WidgetDto {
    const list = devices.filter((d) => this.kinds.connectionCount(d) === 0);
    if (!list.length)
      return widget(this.key, TITLE, { hint: HINT, empty: 'Every device has at least one connection.' });
    return widget(this.key, TITLE, {
      hint: HINT,
      big: { value: list.length, unit: 'devices' },
      list: list.map((d) => ({
        id: d.id,
        kind: d.kind,
        name: d.name,
        note: '',
        placement: placements.get(d.id)?.placement ?? null,
      })),
    });
  }
}
