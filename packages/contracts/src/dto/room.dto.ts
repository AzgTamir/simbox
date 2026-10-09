import { type RoomType } from '../enums';

export interface RoomDto {
  id: string;
  name: string;
  siteId: string;
  roomType: RoomType;
  rackCount: number;
}

export interface CreateRoomRequest {
  name: string;
  siteId: string;
  roomType: RoomType;
}

export interface UpdateRoomRequest {
  name?: string;
}
