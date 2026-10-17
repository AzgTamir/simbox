import { rangeLabel } from '@simbox/contracts';
import { type PlacementValidationResult } from './placementValidationResult';
import { type PlaceSubject } from './subject';

export const DRAG_IDLE_MESSAGE = 'Drag a device to move it. U1 is at the bottom. Hatched U belong to a project.';

/** The spot under the pointer while dragging, with the API's validation result for it. */
export interface DragPreview {
  rackId: string;
  rackName: string;
  lowU: number;
  h: number;
  validationResult: PlacementValidationResult;
}

/** The line under the page head that says what a drop would do. */
export interface DragStatusMessage {
  text: string;
  tone: 'ok' | 'bad' | null;
}

/** What each draggable carries: the item being dragged. */
export interface DraggedSubjectPayload {
  subject: PlaceSubject;
}

/** What the status line says. Pure: the refusal's words are the API's, only the framing is ours. */
export function describeDragStatus(subject: PlaceSubject | null, preview: DragPreview | null): DragStatusMessage {
  if (!subject) return { text: DRAG_IDLE_MESSAGE, tone: null };
  if (!preview) return { text: `Moving ${subject.name}. Drop it on a rack.`, tone: 'ok' };
  const spot = `${preview.rackName} ${rangeLabel(preview.lowU, preview.h)}`;
  const result = preview.validationResult;
  switch (result.kind) {
    case 'accepted':
      return { text: `${spot}: drop to place it here.`, tone: 'ok' };
    case 'alreadyHere':
      return { text: `${subject.name} is here now.`, tone: 'ok' };
    case 'refusedWithReason':
      return { text: result.reason, tone: 'bad' };
    case 'pending':
      return { text: `Checking ${spot}…`, tone: null };
    case 'unavailable':
      return { text: `Couldn't check ${spot}. Drop to try; SimBox decides then.`, tone: null };
  }
}
