import { type ItemDetailDto, ObjectKind } from '@simbox/contracts';
import { type ComponentType } from 'react';
import { DeviceDetail } from '../features/devices/DeviceDetail';
import { PduDetail } from '../features/pdus/PduDetail';
import { SwitchDetail } from '../features/switches/SwitchDetail';
import { UnknownDetail } from './UnknownDetail';

export interface DetailProps {
  detail: ItemDetailDto;
}

/** What the drawer shows for each kind. Add a kind: one entry here and one in kinds.ts. */
const DETAILS: Record<ObjectKind, ComponentType<DetailProps>> = {
  [ObjectKind.Device]: DeviceDetail,
  [ObjectKind.OfficeSwitch]: SwitchDetail,
  [ObjectKind.DcSwitch]: SwitchDetail,
  [ObjectKind.SerialSwitch]: SwitchDetail,
  [ObjectKind.Pdu]: PduDetail,
};

export const detailFor = (kind: ObjectKind | string): ComponentType<DetailProps> =>
  DETAILS[kind as ObjectKind] ?? UnknownDetail;
