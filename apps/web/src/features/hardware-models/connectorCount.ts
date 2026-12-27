import { type HardwareModelDto, ObjectKind } from '@simbox/contracts';

/** "8 outlets" for a PDU, "24 ports" for anything else. */
export const connectorCount = (m: HardwareModelDto): string =>
  m.kind === ObjectKind.Pdu ? `${m.outletCount ?? 0} outlets` : `${m.portCount ?? 0} ports`;
