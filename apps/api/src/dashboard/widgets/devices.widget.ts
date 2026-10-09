import { Injectable } from '@nestjs/common';
import { type WidgetDto } from '@simbox/contracts';
import { type DashboardContext, type DashboardWidget } from '../dashboard-widget';
import { bar, share, widget } from '../widget.helpers';

@Injectable()
export class DevicesWidget implements DashboardWidget {
  readonly key = 'devices';

  build({ projects, devices }: DashboardContext): WidgetDto {
    const total = devices.length;
    return widget(this.key, 'Devices', {
      big: { value: total, unit: 'in your projects' },
      bars: projects.map((p) => {
        const n = devices.filter((d) => d.projectId === p.id).length;
        return bar(p.name, n, share(n, total));
      }),
    });
  }
}
