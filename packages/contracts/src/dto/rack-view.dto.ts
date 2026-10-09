import { type ItemSummary } from '../items';
import { type Site } from '../refs';
import { type Viewable } from '../viewable';
import { type RackDto } from './rack.dto';
import { type RackElevationDto } from './rack-elevation.dto';
import { type RoomDto } from './room.dto';

export interface RackViewItem {
  elevation: RackElevationDto;
  isFullDepth: boolean;
  /** 0 for restricted items. */
  connectionCount: number;
  /** You may drag it (it's visible and you can edit it). */
  canMove: boolean;
  item: Viewable<ItemSummary>;
}

/** Rack space as the browser sees it: never the project. */
export interface RackSpaceView {
  id: string;
  startU: number;
  height: number;
  /** "Your project's space" when true, "Reserved" otherwise. */
  mine: boolean;
  /** You may place items here. */
  canUse: boolean;
}

export interface RackViewDto {
  rack: RackDto;
  items: RackViewItem[];
  space: RackSpaceView[];
  /** You may place items in U that no project owns. */
  canUseUnowned: boolean;
}

export interface OfficeSwitchPortRow {
  portNumber: number;
  device: Viewable<ItemSummary>;
  /** Null for restricted devices. */
  devicePortName: string | null;
}

export interface OfficeSwitchCardDto {
  switch: ItemSummary & { ip: string; portCount: number };
  canEdit: boolean;
  connected: OfficeSwitchPortRow[];
}

/** Everything one room page needs, in one call. */
export interface RoomViewDto {
  room: RoomDto;
  site: Site;
  racks: RackViewDto[];
  officeSwitches: OfficeSwitchCardDto[];
}
