import { ObjectKind } from '@simbox/contracts';
import { type ObjectKindHandler } from '../object-kind.handler';
import { switchConnectionCount, switchFarEnds } from './switch-links';

/** Has no room and never goes in a rack. */
export const officeSwitchKind: ObjectKindHandler<ObjectKind.OfficeSwitch> = {
  kind: ObjectKind.OfficeSwitch,
  defaultHeight: 1,
  connectionCount: switchConnectionCount,
  farEnds: switchFarEnds,
};
