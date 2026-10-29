import { ObjectKind } from '@simbox/contracts';
import { type ObjectKindHandler } from '../object-kind.handler';
import { switchConnectionCount, switchFarEnds } from './switch-links';

export const serialSwitchKind: ObjectKindHandler<ObjectKind.SerialSwitch> = {
  kind: ObjectKind.SerialSwitch,
  defaultHeight: 1,
  connectionCount: switchConnectionCount,
  farEnds: switchFarEnds,
};
