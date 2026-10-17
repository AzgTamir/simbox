import { type RackElevationDto } from '@simbox/contracts';
import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { ApiRequestError, toApiError } from '../../api/api-error';
import { fetchItemDetail } from '../../api/items.queries';
import { keys } from '../../api/keys';
import { type PlacementCall, usePlacementMutation } from '../../api/rack-elevations.queries';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useCarry } from '../carry/CarryProvider';
import { conflictMessage, placeFailedTitle, placeMessage } from './placeMessage';
import { type PlaceSubject, placeItemBody, type PlaceTarget } from './subject';

/** The API call for "put this there" (or take it out when `to` is null). */
export function placementCall(s: PlaceSubject, to: PlaceTarget | null): PlacementCall {
  if (!to) {
    if (!s.from) throw new Error(`${s.name} isn't in a rack`);
    return { action: 'remove', elevationId: s.from.id, version: s.from.version };
  }
  if (s.from) {
    const { rackId, uPosition, face } = to;
    return { action: 'move', elevationId: s.from.id, body: { rackId, uPosition, face, version: s.from.version } };
  }
  return { action: 'place', body: placeItemBody(s, to) };
}

const targetOf = (e: RackElevationDto | null): PlaceTarget | null =>
  e && { rackId: e.rackId, rackName: '', uPosition: e.uPosition, face: e.face };

export interface PlaceOptions {
  /** Forms show the refusal themselves: the error is thrown instead of toasted. */
  inline?: boolean;
}

/**
 * A 409 means the spot changed since the view loaded (the version check). The views reload on their own; this
 * fetches the item again and says what is true now. Any other failure comes back as it was.
 */
async function explainConflict(qc: QueryClient, s: PlaceSubject, error: ApiRequestError): Promise<ApiRequestError> {
  if (error.status !== 409) return error;
  const queryKey = keys.item(s.kind, s.id);
  try {
    // A poll that began before the 409 would be joined by fetchQuery and could hand back the old spot: drop it first.
    await qc.cancelQueries({ queryKey, exact: true });
    const now = await qc.fetchQuery({
      queryKey,
      queryFn: () => fetchItemDetail(s.kind, s.id),
      staleTime: 0,
    });
    return new ApiRequestError({
      status: error.status,
      code: error.code,
      requestId: error.requestId,
      fields: error.fields,
      method: error.method,
      path: error.path,
      message: conflictMessage(s, now),
    });
  } catch {
    return error;
  }
}

/**
 * Put, move or take out, with the success toast and its Undo.
 * A refusal toasts in red (or throws, for forms) and the item stays where it was: the views reload either way.
 */
export function usePlaceItem() {
  const mutation = usePlacementMutation();
  const qc = useQueryClient();
  const toast = useToast();
  const carry = useCarry();
  const { mutateAsync } = mutation;

  const undo = useCallback(
    async (s: PlaceSubject, after: RackElevationDto | null) => {
      const back = targetOf(s.from);
      if (!after && !back) return;
      try {
        await mutateAsync(placementCall({ ...s, from: after }, back));
        toast.show('Move undone.');
      } catch (e) {
        toast.showError("Couldn't undo", await explainConflict(qc, { ...s, from: after }, toApiError(e)));
      }
    },
    [mutateAsync, toast, qc],
  );

  return useCallback(
    async (s: PlaceSubject, to: PlaceTarget | null, opts: PlaceOptions = {}): Promise<boolean> => {
      let after: RackElevationDto | null;
      try {
        after = await mutateAsync(placementCall(s, to));
      } catch (e) {
        const error = await explainConflict(qc, s, toApiError(e));
        if (opts.inline) throw error;
        toast.showError(placeFailedTitle(s, to), error);
        return false;
      }
      carry.placed(s.id);
      toast.show(placeMessage(s, to), { action: { label: 'Undo', run: () => void undo(s, after) } });
      return true;
    },
    [mutateAsync, toast, carry, undo, qc],
  );
}
