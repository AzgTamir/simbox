// Placement logic (rack math and the rules that use it) belongs here in contracts and to the API.
// The API's rules import this file; the web must not copy it. The web's rackGeometry.ts is display-only.
// A human porting the backend copies this file (see docs/implementing-the-api.md).
import { RackFace } from '../enums';

/** Rack math used by the API's rules. U1 is at the bottom. */

export const overlaps = (aLow: number, aHeight: number, bLow: number, bHeight: number): boolean =>
  aLow < bLow + bHeight && bLow < aLow + aHeight;

export const topU = (lowU: number, height: number): number => lowU + height - 1;

/** "U33" or "U32–U33". */
export const rangeLabel = (lowU: number, height: number): string =>
  height > 1 ? `U${lowU}–U${topU(lowU, height)}` : `U${lowU}`;

export const fitsRack = (lowU: number, height: number, rackHeight: number): boolean =>
  lowU >= 1 && topU(lowU, height) <= rackHeight;

/** Two items clash on U when either is full depth or they share a face. Side mounts never clash. */
export const facesClash = (
  a: { face: RackFace; isFullDepth: boolean },
  b: { face: RackFace; isFullDepth: boolean },
): boolean => {
  if (a.face === RackFace.Side || b.face === RackFace.Side) return false;
  return a.isFullDepth || b.isFullDepth || a.face === b.face;
};

/** Every U from lowU up, `height` of them. */
export const unitsOf = (lowU: number, height: number): number[] => Array.from({ length: height }, (_, i) => lowU + i);
