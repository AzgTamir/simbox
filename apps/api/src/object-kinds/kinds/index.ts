import { type ObjectKindHandler } from '../object-kind.handler';
import { dcSwitchKind } from './dc-switch.kind';
import { deviceKind } from './device.kind';
import { officeSwitchKind } from './office-switch.kind';
import { pduKind } from './pdu.kind';
import { serialSwitchKind } from './serial-switch.kind';

/** One entry per ObjectKind. */
export const OBJECT_KIND_HANDLERS: ObjectKindHandler[] = [
  deviceKind,
  officeSwitchKind,
  dcSwitchKind,
  serialSwitchKind,
  pduKind,
] as ObjectKindHandler[];
