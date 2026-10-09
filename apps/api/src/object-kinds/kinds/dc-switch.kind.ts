import { ObjectKind } from '@simbox/contracts';
import { type ObjectKindHandler } from '../object-kind.handler';
import { meetsCreationRule } from './edit-rule';
import { switchConnectionCount, switchFarEnds } from './switch-links';

export const dcSwitchKind: ObjectKindHandler<ObjectKind.DcSwitch> = {
  kind: ObjectKind.DcSwitch,
  rackable: true,
  defaultHeight: 1,
  canEdit: (user) => meetsCreationRule(user, 'dcSwitch'),
  connectionCount: switchConnectionCount,
  farEnds: switchFarEnds,
};
