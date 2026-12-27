import { type ApiError, REQUEST_ID_HEADER } from '@simbox/contracts';
import { reportSessionEnded } from '../auth/sessionEvents';
import { getToken } from '../auth/token';
import { StatusCodes } from 'http-status-codes';
import { ApiRequestError, NO_RESPONSE_STATUS, userMessage } from './api-error';

/** Blank or missing means same-origin `/api`. A trailing slash is dropped so `${API_BASE}/path` never has `//`. */
export function apiBase(configured: string | undefined): string {
  return configured?.trim().replace(/\/+$/, '') || '/api';
}

export const API_BASE = apiBase(typeof window === 'undefined' ? undefined : window.__SIMBOX_CONFIG__?.apiBaseUrl);

type Method = 'GET' | 'POST';
type Query = Record<string, string | number | null | undefined>;

interface RequestOptions {
  body?: unknown;
  query?: Query;
  /** False for sign-in: a 401 there is a wrong password, not an ended session. */
  session?: boolean;
}

function withQuery(path: string, query: Query = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}

function headersFor(body: unknown): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  return headers;
}

async function errorFrom(res: Response, method: Method, url: string): Promise<ApiRequestError> {
  const body = (await res.json().catch(() => ({}))) as Partial<ApiError>;
  return new ApiRequestError({
    status: res.status,
    code: body.code ?? `HTTP_${res.status}`,
    message: userMessage(res.status, body.message),
    requestId: body.requestId ?? res.headers.get(REQUEST_ID_HEADER) ?? 'none',
    fields: body.fields,
    method,
    path: url,
  });
}

const noResponse = (method: Method, url: string) =>
  new ApiRequestError({
    status: NO_RESPONSE_STATUS,
    code: 'NO_RESPONSE',
    message: userMessage(NO_RESPONSE_STATUS, undefined),
    requestId: 'none',
    method,
    path: url,
  });

/** Every API call goes through here: JWT on, one error shape out, and a 401 ends the session. */
export async function request<T>(method: Method, path: string, opts: RequestOptions = {}): Promise<T> {
  const url = withQuery(`${API_BASE}${path}`, opts.query);
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: headersFor(opts.body),
      credentials: 'include',
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
  } catch {
    throw noResponse(method, url);
  }
  if (!res.ok) {
    const error = await errorFrom(res, method, url);
    if (res.status === StatusCodes.UNAUTHORIZED && opts.session !== false) reportSessionEnded();
    throw error;
  }
  if (res.status === StatusCodes.NO_CONTENT) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const http = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, { query }),
  post: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'body'>) =>
    request<T>('POST', path, { ...opts, body: body ?? {} }),
};
