import { type RackElevationDto } from '@simbox/contracts';
import { type RackElevation } from '../entities';

export const toElevationDto = (e: RackElevation): RackElevationDto => ({
  id: e.id,
  rackId: e.rackId,
  objectKind: e.objectKind,
  objectId: e.objectId,
  uPosition: e.uPosition,
  uHeight: e.uHeight,
  face: e.face,
  version: e.version,
});
