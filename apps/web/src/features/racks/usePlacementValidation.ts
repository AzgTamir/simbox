import { type RackFace } from '@simbox/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toApiError } from '../../api/api-error';
import { validatePlacement } from '../../api/rack-elevations.queries';
import {
  type PlacementValidationResult,
  VALIDATION_PENDING,
  VALIDATION_UNAVAILABLE,
  validationResultFromDto,
  validationResultFromError,
} from './placementValidationResult';
import { type PlaceSubject, placeItemBody } from './subject';

/** How long the pointer must rest on one spot before the API is asked. Sweeping across racks asks nothing. */
export const VALIDATION_DEBOUNCE_MS = 120;

/**
 * A remembered refusal or "already here" is trusted for this long. After that it may be stale (someone freed the
 * spot), so the spot is asked again, and a drop on it goes to the API anyway: the server stays authoritative.
 */
export const CACHED_REFUSAL_EXPIRY_MS = 3000;

export interface SpotToValidate {
  rackId: string;
  lowU: number;
  face: RackFace;
}

interface ValidationState {
  spotKey: string | null;
  result: PlacementValidationResult | null;
  /** When `result` was answered by the API (a remembered answer keeps its own time). */
  resultAnsweredAt: number;
  debounceTimer: ReturnType<typeof setTimeout> | null;
  abortController: AbortController | null;
  /** Settled answers for this drag only: coming back to a spot costs nothing, and nothing outlives the drag. */
  answersBySpotKey: Map<string, { result: PlacementValidationResult; answeredAt: number }>;
}

/** Only refusals and "already here" go stale: they are what blocks a drop. */
const isCachedAnswerExpired = (result: PlacementValidationResult, answeredAt: number) =>
  (result.kind === 'refusedWithReason' || result.kind === 'alreadyHere') &&
  Date.now() - answeredAt > CACHED_REFUSAL_EXPIRY_MS;

const createEmptyState = (): ValidationState => ({
  spotKey: null,
  result: null,
  resultAnsweredAt: 0,
  debounceTimer: null,
  abortController: null,
  answersBySpotKey: new Map(),
});

/**
 * Asks the API "could this item go there?" for the spot under the pointer, while dragging.
 * - Debounced per spot (rack, face, U), and a spot already answered in this drag isn't asked again.
 * - Moving to another spot cancels the request for the old one, so a slow answer never paints the wrong spot.
 * - `validationResult` is `pending` until the answer arrives; the drop doesn't wait for it (the API decides on drop).
 */
export function usePlacementValidation(debounceMs: number = VALIDATION_DEBOUNCE_MS) {
  const stateRef = useRef<ValidationState>(createEmptyState());
  const [validationResult, setValidationResult] = useState<PlacementValidationResult | null>(null);

  const cancelPendingValidation = useCallback(() => {
    const state = stateRef.current;
    if (state.debounceTimer) clearTimeout(state.debounceTimer);
    state.abortController?.abort();
    state.debounceTimer = null;
    state.abortController = null;
  }, []);

  const publishResult = useCallback((result: PlacementValidationResult | null, answeredAt: number = Date.now()) => {
    stateRef.current.result = result;
    stateRef.current.resultAnsweredAt = answeredAt;
    setValidationResult(result);
  }, []);

  /** Where the pointer is now; `null` when it is over no rack. */
  const requestValidation = useCallback(
    (subject: PlaceSubject, spot: SpotToValidate | null) => {
      const state = stateRef.current;
      const spotKey = spot ? `${subject.id}|${spot.rackId}|${spot.face}|${spot.lowU}` : null;
      if (spotKey === state.spotKey) return;
      state.spotKey = spotKey;
      cancelPendingValidation();
      if (!spot || !spotKey) return publishResult(null);
      const cached = state.answersBySpotKey.get(spotKey);
      if (cached && !isCachedAnswerExpired(cached.result, cached.answeredAt)) {
        return publishResult(cached.result, cached.answeredAt);
      }
      state.answersBySpotKey.delete(spotKey);
      publishResult(VALIDATION_PENDING);
      state.debounceTimer = setTimeout(() => {
        state.debounceTimer = null;
        const abortController = new AbortController();
        state.abortController = abortController;
        const body = placeItemBody(subject, { rackId: spot.rackId, uPosition: spot.lowU, face: spot.face });
        validatePlacement(body, abortController.signal)
          .then(validationResultFromDto, (error: unknown) =>
            abortController.signal.aborted ? null : validationResultFromError(toApiError(error)),
          )
          .then((result) => {
            if (!result || stateRef.current !== state || state.spotKey !== spotKey) return;
            // A failed validation isn't remembered: the next visit asks again.
            const answeredAt = Date.now();
            if (result !== VALIDATION_UNAVAILABLE) state.answersBySpotKey.set(spotKey, { result, answeredAt });
            publishResult(result, answeredAt);
          });
      }, debounceMs);
    },
    [debounceMs, cancelPendingValidation, publishResult],
  );

  /**
   * The current result, read for the drop (state would be one render late). A refusal or "already here" older than
   * CACHED_REFUSAL_EXPIRY_MS comes back as `null` ("not known"), so the drop is sent and the API decides.
   */
  const resultForDrop = useCallback(() => {
    const { result, resultAnsweredAt } = stateRef.current;
    return result && isCachedAnswerExpired(result, resultAnsweredAt) ? null : result;
  }, []);

  /** A drag started or ended: forget the spot, the answers and anything in flight. */
  const resetValidation = useCallback(() => {
    cancelPendingValidation();
    stateRef.current = createEmptyState();
    setValidationResult(null);
  }, [cancelPendingValidation]);

  useEffect(() => {
    return cancelPendingValidation;
  }, [cancelPendingValidation]);

  return { validationResult, requestValidation, resultForDrop, resetValidation };
}
