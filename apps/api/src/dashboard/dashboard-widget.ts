import { type DeviceItem, type PlacementInfo, type Project, type SimsUser, type WidgetDto } from '@simbox/contracts';

/** Loaded once per dashboard and shared by every widget. */
export interface DashboardContext {
  user: SimsUser;
  projects: Project[];
  /** Devices in your projects. */
  devices: DeviceItem[];
  /** Where each of those devices is, by device id. */
  placements: Map<string, PlacementInfo>;
}

/** One dashboard card. Add a widget: one file in widgets/, one line in widgets/index.ts. No web change. */
export interface DashboardWidget {
  readonly key: string;
  build(ctx: DashboardContext): Promise<WidgetDto> | WidgetDto;
}

export const DASHBOARD_WIDGETS = Symbol('DASHBOARD_WIDGETS');
