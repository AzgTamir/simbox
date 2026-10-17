import { type DragEndEvent, type DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { type RackFace, type RackViewDto } from '@simbox/contracts';
import { useCallback, useMemo, useState } from 'react';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useLatestRef } from '../../ui/useLatestRef';
import { type DragPreview, describeDragStatus } from './dragStatusMessage';
import { VALIDATION_PENDING, isRefusal } from './placementValidationResult';
import { type PlaceSubject } from './subject';
import { type Hover, useDragPointerTracking } from './useDragPointerTracking';
import { usePlaceItem } from './usePlaceItem';
import { usePlacementValidation } from './usePlacementValidation';

export {
  DRAG_IDLE_MESSAGE,
  type DraggedSubjectPayload,
  type DragPreview,
  type DragStatusMessage,
} from './dragStatusMessage';

/** What is on screen during a drag: one state, so the item and the hovered spot always agree. */
interface Presentation {
  subject: PlaceSubject;
  hover: Hover | null;
}

/**
 * Drag items between U and racks. Three parts: the pointer tracking (pointer to rack and U), the placement
 * validation (the API's answer for that spot) and this hook, which turns both into what the page shows and does the
 * drop. The drop is authoritative: the API runs the rules again, and its refusal is shown either way.
 */
export function useRackDrag(racks: RackViewDto[], face: RackFace) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const [shown, setShown] = useState<Presentation | null>(null);
  const placementValidation = usePlacementValidation();
  const faceRef = useLatestRef(face);
  const place = usePlaceItem();
  const toast = useToast();
  const { requestValidation, resultForDrop, resetValidation } = placementValidation;

  const onHover = useCallback(
    (subject: PlaceSubject, hover: Hover | null) => {
      setShown({ subject, hover });
      requestValidation(subject, hover && { rackId: hover.rackId, lowU: hover.lowU, face: faceRef.current });
    },
    [requestValidation, faceRef],
  );

  const pointerTracking = useDragPointerTracking(racks, onHover);
  const { startTracking, stopTracking } = pointerTracking;

  const onDragStart = useCallback(
    (e: DragStartEvent) => {
      resetValidation();
      const subject = startTracking(e);
      if (subject) setShown((s) => s ?? { subject, hover: null });
    },
    [startTracking, resetValidation],
  );

  const finishDrag = useCallback(() => {
    const ended = stopTracking();
    const validationResult = resultForDrop();
    resetValidation();
    setShown(null);
    return { ended, validationResult };
  }, [stopTracking, resultForDrop, resetValidation]);

  const onDragEnd = useCallback(
    (_e: DragEndEvent) => {
      const { ended, validationResult } = finishDrag();
      const hover = ended?.hover;
      if (!ended || !hover) return;
      // Only a refusal the API already gave stops the drop. Pending or unavailable results still send it: the API decides.
      if (isRefusal(validationResult)) toast.show(validationResult.reason, { bad: true });
      else if (validationResult?.kind !== 'alreadyHere')
        void place(ended.subject, {
          rackId: hover.rackId,
          rackName: hover.rackName,
          uPosition: hover.lowU,
          face: faceRef.current,
        });
    },
    [finishDrag, place, toast, faceRef],
  );

  const onDragCancel = useCallback(() => void finishDrag(), [finishDrag]);

  const preview = useMemo<DragPreview | null>(
    () =>
      shown?.hover
        ? { ...shown.hover, validationResult: placementValidation.validationResult ?? VALIDATION_PENDING }
        : null,
    [shown, placementValidation.validationResult],
  );
  const status = useMemo(() => describeDragStatus(shown?.subject ?? null, preview), [shown, preview]);

  return {
    sensors,
    preview,
    status,
    draggingId: shown?.subject.id ?? null,
    onDragStart,
    onDragEnd,
    onDragCancel,
    wasDragJustEnded: pointerTracking.wasDragJustEnded,
  };
}
