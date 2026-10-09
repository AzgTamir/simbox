import { type RackElevationDto } from '@simbox/contracts';
import { useCallback } from 'react';
import { toApiError } from '../../api/api-error';
import { type PlacementCall, usePlacementMutation } from '../../api/rack-elevations.api';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useCarry } from '../carry/CarryProvider';
import { placeFailedTitle, placeMessage } from './placeMessage';
import { type PlaceSubject, type PlaceTarget } from './subject';

/** The API call for "put this there" (or take it out when `to` is null). */
export function placementCall(s: PlaceSubject, to: PlaceTarget | null): PlacementCall {
  if (!to) {
    if (!s.from) throw new Error(`${s.name} isn't in a rack`);
    return { action: 'remove', elevationId: s.from.id, version: s.from.version };
  }
  const spot = { rackId: to.rackId, uPosition: to.uPosition, face: to.face };
  if (s.from) return { action: 'move', elevationId: s.from.id, body: { ...spot, version: s.from.version } };
  return {
    action: 'place',
    body: { ...spot, objectKind: s.kind, objectId: s.id, ...(s.hardwareModelId ? {} : { uHeight: s.h || 1 }) },
  };
}

const targetOf = (e: RackElevationDto | null): PlaceTarget | null =>
  e && { rackId: e.rackId, rackName: '', uPosition: e.uPosition, face: e.face };

export interface PlaceOptions {
  /** Forms show the refusal themselves: the error is thrown instead of toasted. */
  inline?: boolean;
}

/**
 * Put, move or take out, with the success toast and its Undo.
 * A refusal toasts in red (or throws, for forms) and the item stays where it was: the views reload either way.
 */
export function usePlaceItem() {
  const mutation = usePlacementMutation();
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
        toast.showError("Couldn't undo", toApiError(e));
      }
    },
    [mutateAsync, toast],
  );

  return useCallback(
    async (s: PlaceSubject, to: PlaceTarget | null, opts: PlaceOptions = {}): Promise<boolean> => {
      let after: RackElevationDto | null;
      try {
        after = await mutateAsync(placementCall(s, to));
      } catch (e) {
        if (opts.inline) throw e;
        toast.showError(placeFailedTitle(s, to), toApiError(e));
        return false;
      }
      carry.placed(s.id);
      toast.show(placeMessage(s, to), { action: { label: 'Undo', run: () => void undo(s, after) } });
      return true;
    },
    [mutateAsync, toast, carry, undo],
  );
}
