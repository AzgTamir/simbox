import { ApiErrorCode, SimBoxMessages } from '@simbox/contracts';
import { ApiException } from '../common/api-exception';

/**
 * Stands in for a call to your API (SIMS). Every use has a comment next to it saying what the call is,
 * what it sends and what it expects back. Replace each one with the real HTTP call; forward the caller's JWT
 * from RequestContext.token(), and on failure throw ApiException.fromSims(status, code, message) so SIMS's
 * status and message reach the user unchanged.
 *
 * Until then it answers 501 SIMS_API_NOT_WIRED. Run with SIMS_API=fake to use the in-memory SIMS instead.
 */
export function SIMS_API_CALL(): never {
  throw new ApiException(501, ApiErrorCode.SimsApiNotWired, SimBoxMessages.simsNotWired);
}
