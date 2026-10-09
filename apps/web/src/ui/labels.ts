import { type RackDto, type RoomDto, type Site } from '@simbox/contracts';
import { roomTypeLabel } from '../object-kinds/kinds';
import { nameOf } from './format';

/** "Haifa Lab · DC-1 (DC)". */
export const roomOptionLabel = (r: RoomDto, sites: Site[]): string =>
  `${nameOf(sites, r.siteId)} · ${r.name} (${roomTypeLabel[r.roomType] ?? r.roomType})`;

/** "DC-1 · R01 (42U)". */
export const rackOptionLabel = (k: RackDto, rooms: RoomDto[]): string =>
  `${nameOf(rooms, k.roomId)} · ${k.name} (${k.uHeight}U)`;
