// Display only: where to draw a U range and how many U look free. SimBox shows racks; SIMS owns placement.
import { RackFace, type RackViewDto, unitsOf } from '@simbox/contracts';
import { type CSSProperties } from 'react';

/** U taken on a face: items on that face plus full-depth items on the other. Side mounts take no U. Display only. */
export function takenUnits(view: RackViewDto, face: RackFace): Set<number> {
  const taken = new Set<number>();
  view.items.forEach((v) => {
    const e = v.elevation;
    if (e.face === RackFace.Side || e.uPosition === null) return;
    if (e.face !== face && !v.isFullDepth) return;
    unitsOf(e.uPosition, e.uHeight).forEach((u) => taken.add(u));
  });
  return taken;
}

// Display-only count for the rack caption; the API is authoritative on what is free.
export const freeOnFace = (view: RackViewDto, face: RackFace): number =>
  view.rack.uHeight - takenUnits(view, face).size;

/**
 * Where a U range sits in the rack body. U1 is at the bottom. Sizes use the stylesheet's --u,
 * so a range is exactly height × --u tall (items leave a 2px gap).
 */
export function rangeStyle(rackHeight: number, lowU: number, h: number, inset = 0): CSSProperties {
  const fromTop = Math.min(Math.max(rackHeight - (lowU + h - 1), 0), Math.max(rackHeight - h, 0));
  return {
    top: inset ? `calc(var(--u) * ${fromTop} + ${inset}px)` : `calc(var(--u) * ${fromTop})`,
    height: inset ? `calc(var(--u) * ${h} - ${inset * 2}px)` : `calc(var(--u) * ${h})`,
  };
}

/** Rack items are 2px shorter than their range, so neighbours don't touch. */
export const itemStyle = (rackHeight: number, lowU: number, h: number): CSSProperties => ({
  top: `calc(var(--u) * ${rackHeight - (lowU + h - 1)})`,
  height: `calc(var(--u) * ${h} - 2px)`,
});
