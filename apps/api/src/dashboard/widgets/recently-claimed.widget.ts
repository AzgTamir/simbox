import { Injectable } from '@nestjs/common';
import { type WidgetDto } from '@simbox/contracts';
import { type DashboardContext, type DashboardWidget } from '../dashboard-widget';
import { widget } from '../widget.helpers';

const TITLE = 'Recently claimed';
const SHOW = 5;

@Injectable()
export class RecentlyClaimedWidget implements DashboardWidget {
  readonly key = 'recentlyClaimed';

  build({ devices }: DashboardContext): WidgetDto {
    const list = devices
      .filter((d) => d.claimedTime)
      .sort((a, b) => b.claimedTime!.localeCompare(a.claimedTime!))
      .slice(0, SHOW);
    if (!list.length) return widget(this.key, TITLE, { empty: 'Nothing claimed yet.' });
    return widget(this.key, TITLE, {
      list: list.map((d) => ({ id: d.id, kind: d.kind, name: d.name, note: d.claimedTime!, placement: null })),
    });
  }
}
