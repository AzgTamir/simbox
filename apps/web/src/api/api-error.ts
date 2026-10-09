import { type ApiError, type ApiFieldError, SimBoxMessages } from '@simbox/contracts';

/** What users read for each status when the API's own words aren't the right thing to show. */
export const StatusMessages = {
  noResponse: "Can't reach SimBox. Check your connection and try again.",
  server: 'Something went wrong on our side. Nothing was saved.',
  notFound: SimBoxMessages.notFound,
  conflict: SimBoxMessages.versionConflict,
  sessionEnded: SimBoxMessages.sessionEnded,
} as const;

const STATUS_TEXT: Record<number, string> = {
  0: 'No response',
  400: 'Bad request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not found',
  409: 'Conflict',
  422: 'Invalid',
  500: 'Server error',
  501: 'Not wired',
  502: 'Bad gateway',
  503: 'Unavailable',
};

/** An ApiError plus the request it came from, for "Details for support". */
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

/** Plain words for a status. The API's message wins, except for server errors and no answer at all. */
export function userMessage(status: number, apiMessage: string | undefined): string {
  if (status === 0) return StatusMessages.noResponse;
  if (status >= 500 && status !== 501) return StatusMessages.server;
  if (apiMessage) return apiMessage;
  if (status === 401) return StatusMessages.sessionEnded;
  if (status === 404) return StatusMessages.notFound;
  if (status === 409) return StatusMessages.conflict;
  return StatusMessages.server;
}

export const statusLine = (e: Pick<ApiError, 'status'>): string => `${e.status} ${STATUS_TEXT[e.status] ?? ''}`.trim();

/** One line for support: status, code, request and request id. */
export const errorText = (e: ApiRequestError): string =>
  `${statusLine(e)} · ${e.code} · ${e.method} ${e.path} · ${e.requestId}`;

/** Anything thrown while calling the API, as an ApiRequestError. Code bugs read as "something went wrong". */
export function toApiError(err: unknown): ApiRequestError {
  if (err instanceof ApiRequestError) return err;
  return new ApiRequestError({
    status: 0,
    code: 'CLIENT_ERROR',
    message: StatusMessages.server,
    requestId: 'none',
    method: '-',
    path: err instanceof Error ? err.message : String(err),
  });
}
