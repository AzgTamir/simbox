import { ObjectKind } from '@simbox/contracts';
import { type ObjectKindHandler } from '../object-kind.handler';
import { meetsCreationRule } from './edit-rule';
import { switchConnectionCount, switchFarEnds } from './switch-links';

/** Lives in an office or storage room, never in a rack. */
export const officeSwitchKind: ObjectKindHandler<ObjectKind.OfficeSwitch> = {
  kind: ObjectKind.OfficeSwitch,
  rackable: false,
  defaultHeight: 1,
  canEdit: (user) => meetsCreationRule(user, 'officeSwitch'),
  connectionCount: switchConnectionCount,
  farEnds: switchFarEnds,
};
