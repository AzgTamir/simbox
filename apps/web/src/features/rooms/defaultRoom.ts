import { type RoomDto } from '@simbox/contracts';
import { roomHoldsRacks } from '../../object-kinds/kinds';

/** The room a site opens on: the asked-for one, else the first room with racks, else the first room. */
export function pickRoom(rooms: RoomDto[], wanted: string | null): RoomDto | undefined {
  return (
    rooms.find((r) => r.id === wanted) ?? rooms.find((r) => r.rackCount > 0 && roomHoldsRacks(r.roomType)) ?? rooms[0]
  );
}
