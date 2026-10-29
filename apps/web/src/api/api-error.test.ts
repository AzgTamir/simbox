import { SimBoxMessages } from '@simbox/contracts';
import { ApiRequestError, errorText, StatusMessages, toApiError, userMessage } from './api-error';

describe('userMessage', () => {
  it.each([
    [0, 'anything', StatusMessages.noResponse],
    [500, 'stack trace', StatusMessages.server],
    [503, undefined, StatusMessages.server],
    [501, "This part of SimBox isn't connected to SIMS yet.", "This part of SimBox isn't connected to SIMS yet."],
    [401, 'Wrong username or password.', 'Wrong username or password.'],
    [401, undefined, SimBoxMessages.sessionEnded],
    [404, undefined, SimBoxMessages.notFound],
    [403, "You can't open this item.", "You can't open this item."],
  ])('status %s with %s → %s', (status, api, expected) => {
    expect(userMessage(status, api)).toBe(expected);
  });
});

describe('toApiError', () => {
  it('keeps API errors as they are', () => {
    const e = new ApiRequestError({
      status: 403,
      code: 'ITEM_RESTRICTED',
      message: 'x',
      requestId: 'r',
      method: 'GET',
      path: '/api/x',
    });
    expect(toApiError(e)).toBe(e);
    expect(errorText(e)).toBe('403 Forbidden · ITEM_RESTRICTED · GET /api/x · r');
  });

  it('turns code bugs into "something went wrong"', () => {
    expect(toApiError(new Error('boom'))).toMatchObject({
      status: 0,
      code: 'CLIENT_ERROR',
      message: StatusMessages.server,
    });
  });
});
