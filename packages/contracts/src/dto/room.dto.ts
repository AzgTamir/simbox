import { type RoomType } from '../enums';

export interface RoomDto {
  id: string;
  name: string;
  siteId: string;
  roomType: RoomType;
  rackCount: number;
}
