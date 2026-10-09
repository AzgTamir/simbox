import { Inject, Injectable } from '@nestjs/common';
import { type ReferenceApi, type WidgetDto } from '@simbox/contracts';
import { networkIdsOf } from '../../core/item-fields';
import { SIMS } from '../../sims-api/sims-api.tokens';
import { type DashboardContext, type DashboardWidget } from '../dashboard-widget';
import { bar, widget } from '../widget.helpers';

const TITLE = 'Devices per network';

@Injectable()
export class NetworksWidget implements DashboardWidget {
  readonly key = 'networks';

  constructor(@Inject(SIMS.Reference) private readonly reference: ReferenceApi) {}

  async build({ devices }: DashboardContext): Promise<WidgetDto> {
    const networks = await this.reference.networks();
    const counts = networks
      .map((n) => ({ name: n.name, count: devices.filter((d) => networkIdsOf(d).includes(n.id)).length }))
      .filter((n) => n.count > 0);
    if (!counts.length) return widget(this.key, TITLE, { empty: 'No device has a network yet.' });
    const max = Math.max(1, ...counts.map((n) => n.count));
    return widget(this.key, TITLE, { bars: counts.map((n) => bar(n.name, n.count, n.count / max)) });
  }
}
