import { Inject, Injectable } from '@nestjs/common';
import { type DashboardDto, type DeviceItem, ObjectKind, type SearchApi, type SimsUser } from '@simbox/contracts';
import { MyProjects } from '../access/my-projects.service';
import { PlacementResolver } from '../core/placement.resolver';
import { SEARCH_PAGE_SIZE } from '../search/search.service';
import { SIMS } from '../sims-api/sims-api.tokens';
import { DASHBOARD_WIDGETS, type DashboardWidget } from './dashboard-widget';

/** Your projects only. Loads the devices once, then lets each widget build its card. */
@Injectable()
export class DashboardService {
  constructor(
    @Inject(SIMS.Search) private readonly search: SearchApi,
    @Inject(DASHBOARD_WIDGETS) private readonly widgets: DashboardWidget[],
    private readonly myProjects: MyProjects,
    private readonly placements: PlacementResolver,
  ) {}

  async get(user: SimsUser): Promise<DashboardDto> {
    const projects = await this.myProjects.list(user);
    if (!projects.length) return { projects: [], widgets: [] };

    const mine = new Set(projects.map((p) => p.id));
    const page = await this.search.search({
      projectIds: [...mine],
      kind: ObjectKind.Device,
      page: 1,
      pageSize: SEARCH_PAGE_SIZE,
    });
    const devices = page.items.filter(
      (i): i is DeviceItem => i.kind === ObjectKind.Device && !!i.projectId && mine.has(i.projectId),
    );
    const ctx = { user, projects, devices, placements: await this.placements.many(devices) };
    const widgets = await Promise.all(this.widgets.map((w) => w.build(ctx)));
    return { projects: projects.map((p) => ({ id: p.id, name: p.name })), widgets };
  }
}
