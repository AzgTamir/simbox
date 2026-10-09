import { ObjectKind } from '@simbox/contracts';
import { type ObjectKindHandler } from '../object-kind.handler';
import { meetsCreationRule } from './edit-rule';
import { switchConnectionCount, switchFarEnds } from './switch-links';

export const serialSwitchKind: ObjectKindHandler<ObjectKind.SerialSwitch> = {
  kind: ObjectKind.SerialSwitch,
  rackable: true,
  defaultHeight: 1,
  canEdit: (user) => meetsCreationRule(user, 'serialSwitch'),
  connectionCount: switchConnectionCount,
  farEnds: switchFarEnds,
};
