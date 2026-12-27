import { StatusCodes } from 'http-status-codes';
import { stubGlobal } from './globals';

/**
 * A minimal fetch Response: jsdom has no fetch API. Covers what http.ts reads (ok, status, headers.get, json, text).
 */
export function fakeResponse(status: number, body: string | null, headers: Record<string, string> = {}): Response {
  const lowerCased = new Map(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  return {
    ok: status >= StatusCodes.OK && status < StatusCodes.MULTIPLE_CHOICES,
    status,
    headers: { get: (name: string) => lowerCased.get(name.toLowerCase()) ?? null },
    json: async () => JSON.parse(body ?? ''),
    text: async () => body ?? '',
  } as unknown as Response;
}

export const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  fakeResponse(status, JSON.stringify(body), { 'Content-Type': 'application/json', ...headers });

type FetchHandler = (url: string, init: RequestInit) => Promise<Response>;

/** Answers fetch with `handler` for this test. */
export function stubFetchWith(handler: FetchHandler) {
  const fn = jest.fn(handler);
  stubGlobal('fetch', fn);
  return fn;
}

/** Answers each call from the list, in order. Returns the calls it saw. */
export function stubFetch(...answers: (Response | Error)[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  stubFetchWith(async (url, init) => {
    calls.push({ url, init });
    const next = answers.shift();
    if (!next) throw new Error(`unexpected fetch ${url}`);
    if (next instanceof Error) throw next;
    return next;
  });
  return calls;
}

/** A body, or a function of the method and the JSON sent. */
type Route = unknown | ((method: string, body: unknown) => unknown);

/** Answers by path ("/api/devices/floating" → body). Unknown paths get a 404. */
export function stubApi(routes: Record<string, Route>) {
  return stubFetchWith(async (url, init = {}) => {
    const path = url.split('?')[0];
    if (!(path in routes))
      return json(StatusCodes.NOT_FOUND, { code: 'NOT_FOUND', message: 'That item no longer exists.' });
    const route = routes[path];
    const sent = typeof init.body === 'string' ? JSON.parse(init.body) : undefined;
    return json(StatusCodes.OK, typeof route === 'function' ? route(init.method ?? 'GET', sent) : route);
  });
}
