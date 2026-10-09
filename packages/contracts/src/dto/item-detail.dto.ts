import { type Placement, type RoomType } from '../enums';
import { type Item, type ItemSummary } from '../items';
import { type Ref } from '../refs';
import { type Viewable } from '../viewable';
import { type HardwareModelDto } from './hardware-model.dto';
import { type RackElevationDto } from './rack-elevation.dto';

export interface PlacementInfo {
  placement: Placement;
  site: Ref | null;
  room: (Ref & { roomType: RoomType }) | null;
  rack: Ref | null;
  elevation: RackElevationDto | null;
  /** "Haifa Lab · DC-1 · R01 · U33", "Tel Aviv HQ · Office 7F", or "—". */
  where: string;
}

/** The drawer for one item. Restricted items can't be opened. */
export interface ItemDetailDto {
  item: Item;
  placement: PlacementInfo;
  hardwareModel: HardwareModelDto | null;
  uHeight: number;
  isFullDepth: boolean;
  connectionCount: number;
  canEdit: boolean;
  /** Far ends keyed by id: switches and PDUs for a device, devices for a switch or PDU. */
  related: Record<string, Viewable<ItemSummary>>;
}
