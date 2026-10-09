import { type ObjectKind, type Placement } from '../enums';

/** Query string of GET /api/search. The same keys live in the web URL so a search can be shared. */
export interface SearchFilters {
  q?: string;
  site?: string;
  room?: string;
  /** A project id or 'none'. */
  project?: string;
  center?: string;
  tag?: string;
  network?: string;
  kind?: ObjectKind;
  model?: string;
  placement?: Placement;
  connected?: 'yes' | 'no';
}

export const SEARCH_FILTER_KEYS = [
  'q',
  'site',
  'room',
  'project',
  'center',
  'tag',
  'network',
  'kind',
  'model',
  'placement',
  'connected',
] as const satisfies readonly (keyof SearchFilters)[];

export interface SearchRowDto {
  id: string;
  kind: ObjectKind;
  name: string;
  hardwareModelId: string | null;
  projectId: string | null;
  placement: Placement;
  where: string;
  networkIds: string[];
  tagIds: string[];
  connectionCount: number;
  canEdit: boolean;
}

export interface SearchResultDto {
  rows: SearchRowDto[];
  total: number;
}
