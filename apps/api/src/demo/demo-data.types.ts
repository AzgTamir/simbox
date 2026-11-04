import { type HardwareModelDto, type ObjectKind, type RackFace } from '@simbox/contracts';

/**
 * The demo lab for SimBox's own tables. Same lab as the prototype: written by demo/simbox-demo-data.ts,
 * inserted by the seed, and referenced by the fake SIMS (office switch rooms, rack contents).
 */
export interface SimBoxDemoData {
  rooms: { id: string; name: string; siteId: string }[];
  racks: { id: string; name: string; roomId: string; uHeight: number; description: string | null }[];
  elevations: {
    id: string;
    rackId: string;
    objectKind: ObjectKind;
    objectId: string;
    uPosition: number | null;
    uHeight: number;
    face: RackFace;
    version: number;
  }[];
  hardwareModels: Omit<HardwareModelDto, 'inUse'>[];
}
