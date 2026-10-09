import { type RackDto } from '@simbox/contracts';
import { type Rack } from '../entities';

export const toRackDto = (rack: Rack, itemCount: number): RackDto => ({
  id: rack.id,
  name: rack.name,
  roomId: rack.roomId,
  uHeight: rack.uHeight,
  description: rack.description,
  itemCount,
});
