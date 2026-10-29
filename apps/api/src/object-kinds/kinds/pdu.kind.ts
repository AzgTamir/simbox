import { ObjectKind, type PduItem } from '@simbox/contracts';
import { type ItemRef, type ObjectKindHandler } from '../object-kind.handler';
import { uniqueRefs } from './unique-refs';

/** Without a model a PDU is a 0U side mount. */
export const pduKind: ObjectKindHandler<ObjectKind.Pdu> = {
  kind: ObjectKind.Pdu,
  defaultHeight: 0,
  connectionCount: (pdu: PduItem) => pdu.outlets.filter((o) => o.deviceId).length,
  farEnds: (pdu: PduItem): ItemRef[] =>
    uniqueRefs(pdu.outlets.flatMap((o) => (o.deviceId ? [{ kind: ObjectKind.Device, id: o.deviceId }] : []))),
};
