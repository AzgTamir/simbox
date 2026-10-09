import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { rangeLabel, RackFace, unitsOf, type WidgetDto } from '@simbox/contracts';
import { Repository } from 'typeorm';
import { byId, findIn } from '../../core/chunked';
import { Rack, RackElevation, RackSlotOwnership } from '../../database/entities';
import { type DashboardContext, type DashboardWidget } from '../dashboard-widget';
import { bar, share, widget } from '../widget.helpers';

const TITLE = 'Rack space';

/** Space your projects own, and how much of it is in use. */
@Injectable()
export class RackSpaceWidget implements DashboardWidget {
  readonly key = 'rackSpace';

  constructor(
    @InjectRepository(RackSlotOwnership) private readonly spaces: Repository<RackSlotOwnership>,
    @InjectRepository(Rack) private readonly racks: Repository<Rack>,
    @InjectRepository(RackElevation) private readonly elevations: Repository<RackElevation>,
  ) {}

  async build({ projects }: DashboardContext): Promise<WidgetDto> {
    const spaces = await findIn(
      this.spaces,
      'projectId',
      projects.map((p) => p.id),
    );
    if (!spaces.length) return widget(this.key, TITLE, { empty: 'Your projects own no rack space.' });

    const rackIds = spaces.map((s) => s.rackId);
    const [racks, elevations] = await Promise.all([
      findIn(this.racks, 'id', rackIds).then(byId),
      findIn(this.elevations, 'rackId', rackIds),
    ]);
    const taken = takenUnits(elevations);
    let free = 0;
    const bars = spaces
      .sort(
        (a, b) =>
          (racks.get(a.rackId)?.name ?? '').localeCompare(racks.get(b.rackId)?.name ?? '') || b.startU - a.startU,
      )
      .map((s) => {
        const used = unitsOf(s.startU, s.height).filter((u) => taken.get(s.rackId)?.has(u)).length;
        free += s.height - used;
        return bar(
          `${racks.get(s.rackId)?.name ?? '—'} ${rangeLabel(s.startU, s.height)}`,
          `${used}/${s.height}`,
          share(used, s.height),
        );
      });
    return widget(this.key, TITLE, {
      hint: 'Space your projects own. The bar shows U in use.',
      big: { value: free, unit: 'U free' },
      bars,
    });
  }
}

/** U covered by items, per rack. Side mounts cover none. */
function takenUnits(elevations: RackElevation[]): Map<string, Set<number>> {
  const taken = new Map<string, Set<number>>();
  for (const e of elevations) {
    if (e.face === RackFace.Side || e.uPosition === null) continue;
    if (!taken.has(e.rackId)) taken.set(e.rackId, new Set());
    for (const u of unitsOf(e.uPosition, e.uHeight)) taken.get(e.rackId)!.add(u);
  }
  return taken;
}
