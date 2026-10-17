import {
  type ValidatePlacementRequest,
  type MoveItemRequest,
  type PlaceItemRequest,
  type PlacementValidationDto,
  type RackElevationDto,
} from '@simbox/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http, request } from './http';
import { invalidatePlacement } from './invalidate';

/** Put in a rack, move inside or between racks, or take out. The API runs the placement rules each time. */
export type PlacementCall =
  | { action: 'place'; body: PlaceItemRequest }
  | { action: 'move'; elevationId: string; body: MoveItemRequest }
  | { action: 'remove'; elevationId: string; version: number };

export async function runPlacement(call: PlacementCall): Promise<RackElevationDto | null> {
  switch (call.action) {
    case 'place':
      return http.post<RackElevationDto>('/rack-elevations', call.body);
    case 'move':
      return http.patch<RackElevationDto>(`/rack-elevations/${call.elevationId}`, call.body);
    case 'remove':
      await http.delete(`/rack-elevations/${call.elevationId}`, { query: { version: call.version } });
      return null;
  }
}

/** Success or failure, the views load again: a refused move snaps back to what the server has. */
export function usePlacementMutation() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: runPlacement, onSettled: () => invalidatePlacement(qc) });
}

/**
 * Ask the API whether an item could go to a spot. Read-only; answers 200 for every validation result.
 * The placement rules live in the API only: the UI never decides, it asks.
 */
export const validatePlacement = (
  body: ValidatePlacementRequest,
  signal?: AbortSignal,
): Promise<PlacementValidationDto> =>
  request<PlacementValidationDto>('POST', '/rack-elevations/validate-placement', { body, signal });
