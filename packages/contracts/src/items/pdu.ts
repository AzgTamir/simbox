import { type ObjectKind } from '../enums';
import { type CustomField } from './item';

export interface PduOutlet {
  outletNumber: number;
  deviceId: string | null;
}

/** `name` is the PDU's hostname. */
export interface PduItem {
  kind: ObjectKind.Pdu;
  id: string;
  name: string;
  description: string;
  mandalabId: number | null;
  hardwareModelId: string | null;
  zoneId: string | null;
  customFields: CustomField[];
  outlets: PduOutlet[];
}
