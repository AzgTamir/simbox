import { ObjectKind } from '@simbox/contracts';
import { type ObjectKindHandler } from '../object-kind.handler';
import { switchConnectionCount, switchFarEnds } from './switch-links';

export const dcSwitchKind: ObjectKindHandler<ObjectKind.DcSwitch> = {
  kind: ObjectKind.DcSwitch,
  defaultHeight: 1,
  connectionCount: switchConnectionCount,
  farEnds: switchFarEnds,
};
