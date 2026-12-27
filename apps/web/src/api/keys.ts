import { type ObjectKind, type SearchFilters } from '@simbox/contracts';

/** The first part of each query key. A menu click resets a page's roots, so the page loads fresh. */
export const ROOT = {
  me: 'me',
  reference: 'reference',
  rooms: 'rooms',
  roomView: 'room-view',
  hardwareModels: 'hardware-models',
  item: 'item',
  floating: 'floating',
  officeSwitches: 'office-switches',
  usbSwitches: 'usb-switches',
  usbPorts: 'usb-ports',
  search: 'search',
  dashboard: 'dashboard',
} as const;

export type QueryRoot = (typeof ROOT)[keyof typeof ROOT];

export const keys = {
  me: [ROOT.me] as const,
  reference: [ROOT.reference] as const,
  siteRooms: (siteId: string) => [ROOT.rooms, 'site', siteId] as const,
  allRooms: [ROOT.rooms, 'all'] as const,
  roomView: (roomId: string) => [ROOT.roomView, roomId] as const,
  hardwareModels: [ROOT.hardwareModels] as const,
  item: (kind: ObjectKind | string, id: string) => [ROOT.item, kind, id] as const,
  floating: [ROOT.floating] as const,
  officeSwitches: [ROOT.officeSwitches] as const,
  usbSwitches: [ROOT.usbSwitches] as const,
  usbPorts: (usbSwitchId: string) => [ROOT.usbPorts, usbSwitchId] as const,
  search: (filters: SearchFilters) => [ROOT.search, filters] as const,
  dashboard: [ROOT.dashboard] as const,
};
