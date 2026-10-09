import { RackFace, rangeLabel } from '@simbox/contracts';

export const NOWHERE = '—';

/** "Haifa Lab · DC-1 · R01 · U33". Missing parts are left out; nothing at all reads "—". */
export const joinWhere = (...parts: (string | null | undefined)[]): string =>
  parts.filter(Boolean).join(' · ') || NOWHERE;

/** "U33", "U32–U33" or "0U side". */
export const rackSpot = (e: { uPosition: number | null; uHeight: number; face: RackFace }): string =>
  e.face === RackFace.Side || e.uPosition === null ? '0U side' : rangeLabel(e.uPosition, e.uHeight);

export const switchPortLabel = (switchName: string, portNumber: number): string => `${switchName} port ${portNumber}`;
