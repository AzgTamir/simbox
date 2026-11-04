import { HardwareModel } from './hardware-model.entity';
import { Rack } from './rack.entity';
import { RackElevation } from './rack-elevation.entity';
import { Room } from './room.entity';

export { HardwareModel, Rack, RackElevation, Room };

/** SimBox's own tables. Everything else lives in SIMS. */
export const ENTITIES = [Room, Rack, RackElevation, HardwareModel];
