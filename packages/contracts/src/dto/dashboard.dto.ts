import { type ObjectKind, type Placement } from '../enums';
import { type Ref } from '../refs';

export interface BarDto {
  label: string;
  value: string;
  /** 0…1, the filled part of the bar. */
  fraction: number;
}

export interface WidgetListRow {
  id: string;
  kind: ObjectKind;
  name: string;
  note: string;
  placement: Placement | null;
}

/** One generic shape for every widget, so a new widget is one API file and no web change. */
export interface WidgetDto {
  key: string;
  title: string;
  hint: string | null;
  big: { value: number; unit: string } | null;
  bars: BarDto[];
  list: WidgetListRow[];
  /** Shown instead of the body when there is nothing to show. */
  empty: string | null;
}

/** Scoped to the projects you're in. */
export interface DashboardDto {
  projects: Ref[];
  widgets: WidgetDto[];
}
