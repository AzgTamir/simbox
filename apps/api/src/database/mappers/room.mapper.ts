import { type RoomDto } from '@simbox/contracts';
import { type Room } from '../entities';

export const toRoomDto = (room: Room, rackCount: number): RoomDto => ({
  id: room.id,
  name: room.name,
  siteId: room.siteId,
  roomType: room.roomType,
  rackCount,
});
