import { type ObjectKind } from '../enums';
import { type DcSwitchItem, type Item, type PduItem, type SerialSwitchItem } from '../items';
import { type UpdateSwitch } from './office-switches.api';

interface CreateInfraBase {
  name: string;
  description: string;
  hardwareModelId: string | null;
  /** SIMS stores a zone on these; SimBox doesn't ask for one. */
  zoneId: string | null;
}

export interface CreateDcSwitch extends CreateInfraBase {
  ip: string;
  portCount: number;
}

export interface CreateSerialSwitch extends CreateInfraBase {
  portCount: number;
}

export interface CreatePdu extends CreateInfraBase {
  outletCount: number;
}

export type InfrastructureKind = ObjectKind.DcSwitch | ObjectKind.SerialSwitch | ObjectKind.Pdu;

export interface InfrastructureApi {
  /** These create every port / outlet with the item. */
  createDcSwitch(input: CreateDcSwitch): Promise<DcSwitchItem>;
  createSerialSwitch(input: CreateSerialSwitch): Promise<SerialSwitchItem>;
  createPdu(input: CreatePdu): Promise<PduItem>;
  update(kind: InfrastructureKind, id: string, patch: UpdateSwitch): Promise<Item>;
}
