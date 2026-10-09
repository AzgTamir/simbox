import { type DeviceItem, ObjectKind, type SimsUser } from '@simbox/contracts';
import { roleOn } from '../../access/role.util';
import { creationRules } from '../../config/creation-rules.config';
import { type ItemRef, type ObjectKindHandler } from '../object-kind.handler';
import { meetsCreationRule, uniqueRefs } from './edit-rule';

export const deviceKind: ObjectKindHandler<ObjectKind.Device> = {
  kind: ObjectKind.Device,
  rackable: true,
  defaultHeight: 1,

  /** A device in a project: your role on that project. Without a project: the device creation rule. */
  canEdit(user: SimsUser, device: DeviceItem): boolean {
    if (device.projectId) return roleOn(user, device.projectId) >= creationRules.device.minRole;
    return meetsCreationRule(user, 'device');
  },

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
