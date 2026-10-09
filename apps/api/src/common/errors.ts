import { ApiErrorCode, SimBoxMessages } from '@simbox/contracts';
import { ApiException } from './api-exception';

/** The refusals SimBox makes itself, so services read as plain sentences. */
export const Errors = {
  notFound: (message: string = SimBoxMessages.notFound) => new ApiException(404, ApiErrorCode.NotFound, message),
  restricted: () => new ApiException(403, ApiErrorCode.Restricted, SimBoxMessages.restricted),
  forbidden: (message: string = SimBoxMessages.notAllowed) => new ApiException(403, ApiErrorCode.Forbidden, message),
  ruleBlocked: (message: string) => new ApiException(422, ApiErrorCode.RuleBlocked, message),
  versionConflict: () => new ApiException(409, ApiErrorCode.VersionConflict, SimBoxMessages.versionConflict),
  notEmpty: (message: string) => new ApiException(409, ApiErrorCode.NotEmpty, message),
  inUse: () => new ApiException(409, ApiErrorCode.InUse, SimBoxMessages.modelInUse),
  spaceOverlaps: () => new ApiException(409, ApiErrorCode.SpaceOverlaps, SimBoxMessages.spaceOverlaps),
  unauthorized: () => new ApiException(401, ApiErrorCode.Unauthorized, SimBoxMessages.sessionEnded),
  invalid: (field: string, message: string) =>
    new ApiException(400, ApiErrorCode.Validation, message, [{ field, message }]),
};
