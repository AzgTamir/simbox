import { ApiErrorCode, SimBoxMessages } from '@simbox/contracts';
import { ApiException } from './api-exception';

/** The refusals SimBox makes itself, so services read as plain sentences. */
export const Errors = {
  notFound: (message: string = SimBoxMessages.notFound) => new ApiException(404, ApiErrorCode.NotFound, message),
  restricted: () => new ApiException(403, ApiErrorCode.Restricted, SimBoxMessages.restricted),
  forbidden: (message: string = SimBoxMessages.notAllowed) => new ApiException(403, ApiErrorCode.Forbidden, message),
  unauthorized: () => new ApiException(401, ApiErrorCode.Unauthorized, SimBoxMessages.sessionEnded),
  invalid: (field: string, message: string) =>
    new ApiException(400, ApiErrorCode.Validation, message, [{ field, message }]),
};
