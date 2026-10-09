import { ApiErrorCode, SimBoxMessages } from '@simbox/contracts';
import { ApiException } from '../../common/api-exception';

/** The refusals the fake SIMS gives. Plain words, never a role name. */
export const FakeErrors = {
  unauthorized: () => new ApiException(401, ApiErrorCode.Unauthorized, SimBoxMessages.sessionEnded),
  badCredentials: () => new ApiException(401, ApiErrorCode.BadCredentials, SimBoxMessages.badCredentials),
  forbidden: (message: string = SimBoxMessages.notAllowed) => new ApiException(403, ApiErrorCode.Forbidden, message),
  privateDevice: () =>
    new ApiException(403, 'PRIVATE_DEVICE', 'Only the owner can release a private device from its project.'),
  notFound: () => new ApiException(404, ApiErrorCode.NotFound, SimBoxMessages.notFound),
  conflict: (code: string, message: string) => new ApiException(409, code, message),
  invalid: (field: string, message: string) =>
    new ApiException(400, ApiErrorCode.Validation, message, [{ field, message }]),
};
