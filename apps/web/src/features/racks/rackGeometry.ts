// Display only: SimBox shows racks, SIMS owns placement.
import { RackFace, type RackViewDto, type RackViewItem, unitsOf } from '@simbox/contracts';
import { type CSSProperties } from 'react';

/** Whether an item shows on this face: its own face, or the other one when it is full depth. Side mounts never do. */
export function showsOnFace(entry: RackViewItem, face: RackFace): boolean {
  const e = entry.elevation;
  if (e.face === RackFace.Side || e.uPosition === null) return false;
  return e.face === face || entry.isFullDepth;
}

export function freeOnFace(view: RackViewDto, face: RackFace): number {
  const taken = new Set<number>();
  for (const entry of view.items) {
    const { uPosition, uHeight } = entry.elevation;
    if (showsOnFace(entry, face) && uPosition !== null) unitsOf(uPosition, uHeight).forEach((u) => taken.add(u));
  }
  return view.rack.uHeight - taken.size;
}

/** Positions an item by its U range. 2px shorter than the range, so neighbours don't touch. */
export const itemStyle = (rackHeight: number, lowU: number, h: number): CSSProperties => ({
  top: `calc(var(--u) * ${rackHeight - (lowU + h - 1)})`,
  height: `calc(var(--u) * ${h} - 2px)`,
});
