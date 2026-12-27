import { StatusCodes } from 'http-status-codes';
import { SimBoxMessages } from '@simbox/contracts';
import {
  ApiRequestError,
  errorText,
  NO_RESPONSE_STATUS,
  StatusMessages,
  statusLine,
  toApiError,
  userMessage,
} from './api-error';

describe('userMessage', () => {
  it.each([
    [NO_RESPONSE_STATUS, 'anything', StatusMessages.noResponse],
    [StatusCodes.INTERNAL_SERVER_ERROR, 'stack trace', StatusMessages.server],
    [StatusCodes.SERVICE_UNAVAILABLE, undefined, StatusMessages.server],
    [
      StatusCodes.NOT_IMPLEMENTED,
      "This part of SimBox isn't connected to SIMS yet.",
      "This part of SimBox isn't connected to SIMS yet.",
    ],
    [StatusCodes.NOT_IMPLEMENTED, undefined, StatusMessages.server],
    [StatusCodes.UNAUTHORIZED, 'Wrong username or password.', 'Wrong username or password.'],
    [StatusCodes.UNAUTHORIZED, undefined, SimBoxMessages.sessionEnded],
    [StatusCodes.NOT_FOUND, undefined, SimBoxMessages.notFound],
    [StatusCodes.NOT_FOUND, '', SimBoxMessages.notFound],
    [StatusCodes.FORBIDDEN, "You can't open this item.", "You can't open this item."],
    [StatusCodes.IM_A_TEAPOT, undefined, StatusMessages.server],
  ])('status %s with %p → %s', (status, api, expected) => {
    expect(userMessage(status, api)).toBe(expected);
  });
});

describe('statusLine', () => {
  it('adds the standard reason phrase, and only the number for a status nobody defines', () => {
    expect(statusLine({ status: StatusCodes.NOT_FOUND })).toBe('404 Not Found');
    expect(statusLine({ status: StatusCodes.NOT_IMPLEMENTED })).toBe('501 Not Implemented');
    expect(statusLine({ status: NO_RESPONSE_STATUS })).toBe('0 No response');
    expect(statusLine({ status: 599 })).toBe('599');
  });
});

describe('toApiError', () => {
  it('keeps API errors as they are', () => {
    const e = new ApiRequestError({
      status: StatusCodes.FORBIDDEN,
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
      status: NO_RESPONSE_STATUS,
      code: 'CLIENT_ERROR',
      message: StatusMessages.server,
      path: 'boom',
    });
  });

  it('copes with things thrown that are not errors', () => {
    expect(toApiError('just a string')).toMatchObject({ code: 'CLIENT_ERROR', path: 'just a string' });
    expect(toApiError(undefined)).toMatchObject({ code: 'CLIENT_ERROR', path: 'undefined' });
  });
});
