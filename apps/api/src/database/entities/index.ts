import { HardwareModel } from './hardware-model.entity';
import { Rack } from './rack.entity';
import { RackElevation } from './rack-elevation.entity';
import { RackSlotOwnership } from './rack-slot-ownership.entity';
import { Room } from './room.entity';

export { HardwareModel, Rack, RackElevation, RackSlotOwnership, Room };

/** SimBox's own tables. Everything else lives in SIMS. */
export const ENTITIES = [Room, Rack, RackElevation, RackSlotOwnership, HardwareModel];
