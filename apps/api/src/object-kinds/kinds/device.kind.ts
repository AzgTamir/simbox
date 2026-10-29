import { type DeviceItem, ObjectKind } from '@simbox/contracts';
import { type ItemRef, type ObjectKindHandler } from '../object-kind.handler';
import { uniqueRefs } from './unique-refs';

export const deviceKind: ObjectKindHandler<ObjectKind.Device> = {
  kind: ObjectKind.Device,
  defaultHeight: 1,

  connectionCount(device: DeviceItem): number {
    return device.ports.filter((p) => p.switchPort).length + device.outlets.length + (device.serial ? 1 : 0);
  },

  farEnds(device: DeviceItem): ItemRef[] {
    return uniqueRefs([
      ...device.ports.flatMap((p) =>
        p.switchPort ? [{ kind: p.switchPort.switchKind, id: p.switchPort.switchId }] : [],
      ),
      ...device.outlets.map((o) => ({ kind: ObjectKind.Pdu, id: o.pduId })),
      ...(device.serial ? [{ kind: ObjectKind.SerialSwitch, id: device.serial.serialSwitchId }] : []),
    ]);
  },
};
