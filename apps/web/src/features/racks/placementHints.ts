import { facesClash, fitsRack, overlaps, RackFace, type RackViewDto, RuleMessages, unitsOf } from '@simbox/contracts';
import { type PlaceSubject } from './subject';

export type Hint = { ok: true } | { ok: false; same?: boolean; reason: string };

export interface HintTarget {
  rack: RackViewDto;
  lowU: number;
  face: RackFace;
}

const SAME: Hint = { ok: false, same: true, reason: 'Current spot' };

/**
 * What the drag shows before you drop: the API's placement rules, in the same order and words,
 * run on what this room view already has. The API checks again on drop.
 */
export function placementHint(s: PlaceSubject, to: HintTarget, fromRack: RackViewDto | null): Hint {
  const { rack, lowU, face } = to;
  const from = s.from;
  if (from && from.rackId === rack.rack.id && from.uPosition === lowU && from.face === face) return SAME;
  return (
    connectedStays(s, rack) ??
    fitsTheRack(s, to) ??
    slotFree(s, to) ??
    leavingSpace(s, fromRack) ??
    arrivingSpace(rack, lowU, s.h) ?? { ok: true }
  );
}

const no = (reason: string): Hint => ({ ok: false, reason });

function connectedStays(s: PlaceSubject, rack: RackViewDto): Hint | null {
  const leaving = !s.from || s.from.rackId !== rack.rack.id;
  return s.connectionCount > 0 && leaving ? no(RuleMessages.connected(s.connectionCount)) : null;
}

function fitsTheRack(s: PlaceSubject, { rack, lowU }: HintTarget): Hint | null {
  const H = rack.rack.uHeight;
  return fitsRack(lowU, s.h, H) ? null : no(RuleMessages.doesntFit(s.h, rack.rack.name, H));
}

function slotFree(s: PlaceSubject, { rack, lowU, face }: HintTarget): Hint | null {
  const hit = rack.items.find(
    (v) =>
      v.item.data.id !== s.id &&
      v.elevation.face !== RackFace.Side &&
      v.elevation.uPosition !== null &&
      overlaps(v.elevation.uPosition, v.elevation.uHeight, lowU, s.h) &&
      facesClash({ face: v.elevation.face, isFullDepth: v.isFullDepth }, { face, isFullDepth: s.isFullDepth }),
  );
  if (!hit || hit.elevation.uPosition === null) return null;
  const by = hit.item.access === 'full' ? hit.item.data.name : null;
  return no(RuleMessages.taken(Math.max(hit.elevation.uPosition, lowU), by));
}

/** The first U in the range you may not use, as "other project" or "not assigned". */
function spaceProblem(rack: RackViewDto, lowU: number, h: number): 'other' | 'unassigned' | null {
  for (const u of unitsOf(lowU, h)) {
    const space = rack.space.find((sp) => u >= sp.startU && u < sp.startU + sp.height);
    if (space && !space.canUse) return 'other';
    if (!space && !rack.canUseUnowned) return 'unassigned';
  }
  return null;
}

function leavingSpace(s: PlaceSubject, fromRack: RackViewDto | null): Hint | null {
  const from = s.from;
  if (!from || !fromRack || from.face === RackFace.Side || from.uPosition === null) return null;
  const p = spaceProblem(fromRack, from.uPosition, from.uHeight);
  if (p === 'other') return no(RuleMessages.leavingOtherProject);
  if (p === 'unassigned') return no(RuleMessages.leavingNotAssigned);
  return null;
}

function arrivingSpace(rack: RackViewDto, lowU: number, h: number): Hint | null {
  const p = spaceProblem(rack, lowU, h);
  if (p === 'other') return no(RuleMessages.spaceOtherProject);
  if (p === 'unassigned') return no(RuleMessages.spaceNotAssigned);
  return null;
}
