import { type ApiError, REQUEST_ID_HEADER } from '@simbox/contracts';
import { reportSessionEnded } from '../auth/sessionEvents';
import { getToken } from '../auth/token';
import { ApiRequestError, userMessage } from './api-error';

/** From /config.js at runtime (see index.html); same-origin `/api` when it isn't there. */
export const API_BASE = apiBase(typeof window === 'undefined' ? undefined : window.__SIMBOX_CONFIG__?.apiBaseUrl);

/** An empty or blank setting means "not set"; a trailing slash is dropped so `${API_BASE}/path` never has `//`. */
export function apiBase(configured: string | undefined): string {
  const trimmed = configured?.trim().replace(/\/+$/, '');
  return trimmed || '/api';
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';
type Query = Record<string, string | number | null | undefined>;

export interface RequestOptions {
  body?: unknown;
  query?: Query;
  /** false for sign-in: a 401 there is a wrong password, not an ended session. */
  session?: boolean;
  /** Abort the call (a stale placement validation). An aborted call rejects with the browser's AbortError, not an ApiError. */
  signal?: AbortSignal;
}

function withQuery(path: string, query?: Query): string {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
  });
  const s = params.toString();
  return s ? `${path}?${s}` : path;
}

async function readError(res: Response, method: Method, path: string): Promise<ApiRequestError> {
  let body: Partial<ApiError> = {};
  try {
    body = (await res.json()) as Partial<ApiError>;
  } catch {
    /* not JSON: keep the status */
  }
  return new ApiRequestError({
    status: res.status,
    code: body.code ?? `HTTP_${res.status}`,
    message: userMessage(res.status, body.message),
    requestId: body.requestId ?? res.headers.get(REQUEST_ID_HEADER) ?? 'none',
    fields: body.fields,
    method,
    path,
  });
}

/** Every SimBox API call goes through here: JWT on, one ApiError shape out, 401 ends the session. */
export async function request<T>(method: Method, path: string, opts: RequestOptions = {}): Promise<T> {
  const url = withQuery(`${API_BASE}${path}`, opts.query);
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'include',
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      signal: opts.signal,
    });
  } catch (e) {
    if (opts.signal?.aborted) throw e;
    throw new ApiRequestError({
      status: 0,
      code: 'NO_RESPONSE',
      message: userMessage(0, undefined),
      requestId: 'none',
      method,
      path: url,
    });
  }
  if (!res.ok) {
    const error = await readError(res, method, url);
    if (res.status === 401 && opts.session !== false) reportSessionEnded();
    throw error;
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const http = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, { query }),
  post: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'body'>) =>
    request<T>('POST', path, { ...opts, body: body ?? {} }),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, { body }),
  delete: <T = void>(path: string, opts?: Omit<RequestOptions, 'session'>) => request<T>('DELETE', path, opts),
};
