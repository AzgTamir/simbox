import { type PlacementValidationDto } from '@simbox/contracts';
import { type ApiRequestError } from '../../api/api-error';

/**
 * What the drag shows for the spot under the pointer. The words and the yes/no come from the API
 * (`POST /rack-elevations/validate-placement`); the UI decides nothing.
 */
export type PlacementValidationResult =
  /** Asked, no answer yet. Neutral: not green, not red. */
  | { kind: 'pending' }
  | { kind: 'accepted' }
  /** The item is already there (the API's "Current spot"). Not an error. */
  | { kind: 'alreadyHere' }
  | { kind: 'refusedWithReason'; reason: string }
  /** The validation request itself failed (offline, server error). Neutral; the drop still goes to the API, which decides. */
  | { kind: 'unavailable' };

export const VALIDATION_PENDING: PlacementValidationResult = { kind: 'pending' };
export const VALIDATION_UNAVAILABLE: PlacementValidationResult = { kind: 'unavailable' };

export function validationResultFromDto(dto: PlacementValidationDto): PlacementValidationResult {
  if (dto.ok) return { kind: 'accepted' };
  return dto.same ? { kind: 'alreadyHere' } : { kind: 'refusedWithReason', reason: dto.reason };
}

/**
 * A 400 (a spot the API can't even read, e.g. below U1) or 404 (the item or rack is gone, say after a CLI change)
 * is the API's answer too: show its words. Anything else means the validation didn't happen.
 */
export function validationResultFromError(error: ApiRequestError): PlacementValidationResult {
  if (error.status === 400 || error.status === 404) {
    return { kind: 'refusedWithReason', reason: error.fields?.[0]?.message ?? error.message };
  }
  return VALIDATION_UNAVAILABLE;
}

/** True when the spot is a known refusal: the only result that stops a drop before it is sent. */
export const isRefusal = (
  result: PlacementValidationResult | null | undefined,
): result is { kind: 'refusedWithReason'; reason: string } => result?.kind === 'refusedWithReason';
