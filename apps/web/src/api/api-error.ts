import { type ApiError, type ApiFieldError, SimBoxMessages } from '@simbox/contracts';
import { getReasonPhrase, StatusCodes } from 'http-status-codes';

/** Not an HTTP status: the request never got an answer. */
export const NO_RESPONSE_STATUS = 0;

export const StatusMessages = {
  noResponse: "Can't reach SimBox. Check your connection and try again.",
  server: 'Something went wrong on our side.',
  notFound: SimBoxMessages.notFound,
  sessionEnded: SimBoxMessages.sessionEnded,
} as const;

/** "Not Found", "Forbidden", …; empty for a status the library doesn't know. */
function reasonPhrase(status: number): string {
  if (status === NO_RESPONSE_STATUS) return 'No response';
  try {
    return getReasonPhrase(status);
  } catch {
    return '';
  }
}

export class ApiRequestError extends Error implements ApiError {
  readonly status: number;
  readonly code: string;
  readonly requestId: string;
  readonly fields?: ApiFieldError[];
  readonly method: string;
  readonly path: string;

  constructor(e: ApiError & { method: string; path: string }) {
    super(e.message);
    this.name = 'ApiRequestError';
    this.status = e.status;
    this.code = e.code;
    this.requestId = e.requestId;
    this.fields = e.fields;
    this.method = e.method;
    this.path = e.path;
  }
}

/**
 * The API's message wins, except when nothing answered and for server errors (their text is for developers).
 * Not Implemented is the exception: it says, in plain words, that a part of SimBox isn't connected to SIMS yet.
 */
export function userMessage(status: number, apiMessage: string | undefined): string {
  if (status === NO_RESPONSE_STATUS) return StatusMessages.noResponse;
  if (status >= StatusCodes.INTERNAL_SERVER_ERROR && status !== StatusCodes.NOT_IMPLEMENTED)
    return StatusMessages.server;
  if (apiMessage) return apiMessage;
  if (status === StatusCodes.UNAUTHORIZED) return StatusMessages.sessionEnded;
  if (status === StatusCodes.NOT_FOUND) return StatusMessages.notFound;
  return StatusMessages.server;
}

export const statusLine = (e: Pick<ApiError, 'status'>): string => `${e.status} ${reasonPhrase(e.status)}`.trim();

export const errorText = (e: ApiRequestError): string =>
  `${statusLine(e)} · ${e.code} · ${e.method} ${e.path} · ${e.requestId}`;

/** Anything thrown while calling the API, as an ApiRequestError. Code bugs read as "something went wrong". */
export function toApiError(err: unknown): ApiRequestError {
  if (err instanceof ApiRequestError) return err;
  return new ApiRequestError({
    status: NO_RESPONSE_STATUS,
    code: 'CLIENT_ERROR',
    message: StatusMessages.server,
    requestId: 'none',
    method: '-',
    path: err instanceof Error ? err.message : String(err),
  });
}
