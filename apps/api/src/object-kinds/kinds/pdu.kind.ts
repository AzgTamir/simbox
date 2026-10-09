import { ObjectKind, type PduItem } from '@simbox/contracts';
import { type ItemRef, type ObjectKindHandler } from '../object-kind.handler';
import { meetsCreationRule, uniqueRefs } from './edit-rule';

/** Without a model a PDU is a 0U side mount. */
export const pduKind: ObjectKindHandler<ObjectKind.Pdu> = {
  kind: ObjectKind.Pdu,
  rackable: true,
  defaultHeight: 0,
  canEdit: (user) => meetsCreationRule(user, 'pdu'),
  connectionCount: (pdu: PduItem) => pdu.outlets.filter((o) => o.deviceId).length,
  farEnds: (pdu: PduItem): ItemRef[] =>
    uniqueRefs(pdu.outlets.flatMap((o) => (o.deviceId ? [{ kind: ObjectKind.Device, id: o.deviceId }] : []))),
};
