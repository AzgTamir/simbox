import { type ObjectKind } from '../enums';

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
  outlets: PduOutlet[];
}
