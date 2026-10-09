import { type ObjectKind, type SearchFilters } from '@simbox/contracts';

/** Query keys. The first part is the "root" a page resets when you open it from the menu. */
export const keys = {
  me: ['me'] as const,
  capabilities: ['capabilities'] as const,
  reference: ['reference'] as const,
  siteRooms: (siteId: string) => ['rooms', 'site', siteId] as const,
  allRooms: ['rooms', 'all'] as const,
  roomView: (roomId: string) => ['room-view', roomId] as const,
  racks: ['racks'] as const,
  rackSpace: ['rack-space'] as const,
  hardwareModels: ['hardware-models'] as const,
  item: (kind: ObjectKind | string, id: string) => ['item', kind, id] as const,
  floating: ['floating'] as const,
  connectOptions: (deviceId: string, port: number) => ['connect-options', deviceId, port] as const,
  search: (filters: SearchFilters) => ['search', filters] as const,
  dashboard: ['dashboard'] as const,
  permissions: (projectId: string) => ['permissions', projectId] as const,
};

/** Roots that change when anything in the lab moves, connects or is created. */
export const LAB_ROOTS = ['room-view', 'rooms', 'racks', 'floating', 'search', 'dashboard', 'item', 'hardware-models'];
