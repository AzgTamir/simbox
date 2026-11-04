import { type ObjectKind } from '../enums';
import { type CustomField } from './item';

export interface PduOutlet {
  outletNumber: number;
  deviceId: string | null;
}

/** SIMS PowerDistributionUnit. `name` is its Hostname; `outlets.length` is outletsAmount. */
export interface PduItem {
  kind: ObjectKind.Pdu;
  id: string;
  name: string;
  description: string;
  mandalabId: number | null;
  hardwareModelId: string | null;
  zoneId: string | null;
  /** Extra fields added to this PDU in SIMS. */
  customFields: CustomField[];
  outlets: PduOutlet[];
}
