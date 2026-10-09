import { type ObjectKind } from '../enums';
import { type Item } from '../items';
import { type Page } from '../refs';

export interface SimsSearchQuery {
  /** Free text over name, description, IP, MAC, MAC annotation, tag, network and Mandalab ID. */
  q?: string;
  /** A project id, or 'none' for items with no project. */
  projectId?: string;
  /** Any of these projects (dashboard scope). */
  projectIds?: string[];
  centerId?: string;
  tagId?: string;
  networkId?: string;
  kind?: ObjectKind;
  hardwareModelId?: string;
  page: number;
  pageSize: number;
}

export interface SearchApi {
  /** Never returns restricted items. */
  search(q: SimsSearchQuery): Promise<Page<Item>>;
}
