import { ObjectKind, type SwitchItem } from '@simbox/contracts';
import { type ItemRef } from '../object-kind.handler';
import { uniqueRefs } from './unique-refs';

/** Shared by the three switch kinds: links live on the switch's ports. */
export const switchConnectionCount = (sw: SwitchItem): number => sw.ports.filter((p) => p.link).length;

export const switchFarEnds = (sw: SwitchItem): ItemRef[] =>
  uniqueRefs(sw.ports.flatMap((p) => (p.link ? [{ kind: ObjectKind.Device, id: p.link.deviceId }] : [])));
