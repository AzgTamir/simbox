/** The shape of every API error. `message` is shown to the user as is. */
export interface ApiError {
  /** 0 = no response. */
  status: number;
  code: string;
  /** Plain words, never a role name. */
  message: string;
  /** Also sent as X-Request-Id and written to the server log. */
  requestId: string;
  /** 400 only. */
  fields?: ApiFieldError[];
}

export interface ApiFieldError {
  field: string;
  message: string;
}

/** Codes SimBox itself produces. SIMS codes (e.g. PRIVATE_DEVICE) pass through unchanged. */
export const ApiErrorCode = {
  BadCredentials: 'BAD_CREDENTIALS',
  Unauthorized: 'UNAUTHORIZED',
  Forbidden: 'FORBIDDEN',
  NotFound: 'NOT_FOUND',
  Validation: 'VALIDATION',
  Restricted: 'ITEM_RESTRICTED',
  SimsApiNotWired: 'SIMS_API_NOT_WIRED',
  Internal: 'INTERNAL',
  NoResponse: 'NO_RESPONSE',
} as const;

export const REQUEST_ID_HEADER = 'X-Request-Id';
