import { type CapabilitiesDto, type MeDto, type ReferenceDto } from '@simbox/contracts';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { type ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { keys } from '../api/keys';
import { createQueryClient } from '../app/queryClient';
import { LabProvider } from '../capabilities/LabContext';
import { SchemeProvider } from '../theme/SchemeProvider';
import { ToastProvider } from '../ui/toasts/ToastProvider';
import { CAPS, ME, REF } from './fixtures';

interface Options {
  caps?: CapabilitiesDto;
  ref?: ReferenceDto;
  me?: MeDto;
  route?: string;
  floating?: unknown[];
  /** Fill the cache before the first render, e.g. an item that was opened before. */
  seed?: (qc: QueryClient) => void;
}

/** Renders inside the app's providers, with capabilities and lookups already loaded (no network). */
export function renderWithLab(ui: ReactElement, opts: Options = {}) {
  const qc = createQueryClient();
  qc.setQueryData(keys.capabilities, opts.caps ?? CAPS);
  qc.setQueryData(keys.reference, opts.ref ?? REF);
  qc.setQueryData(keys.me, opts.me ?? ME);
  qc.setQueryData(keys.floating, opts.floating ?? []);
  opts.seed?.(qc);
  const view = render(
    <QueryClientProvider client={qc}>
      <SchemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[opts.route ?? '/']}>
            <LabProvider>{ui}</LabProvider>
          </MemoryRouter>
        </ToastProvider>
      </SchemeProvider>
    </QueryClientProvider>,
  );
  return { qc, ...view };
}

/** A fetch stub that answers each call from a list, in order. */
export function stubFetch(...answers: (Response | Error)[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fn = vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const next = answers.shift();
    if (!next) throw new Error(`unexpected fetch ${url}`);
    if (next instanceof Error) throw next;
    return next;
  });
  vi.stubGlobal('fetch', fn);
  return calls;
}

export const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });

/** Answers one path: a body, or a function of the method and the JSON sent. */
type Route = unknown | ((method: string, body: unknown) => unknown);

/** A fetch stub that answers by path ("/api/devices/floating" → body). Unknown paths get a 404. */
export function stubApi(routes: Record<string, Route>) {
  const fn = vi.fn(async (url: string, init: RequestInit = {}) => {
    const path = url.split('?')[0];
    if (!(path in routes)) return json(404, { code: 'NOT_FOUND', message: 'That item no longer exists.' });
    const route = routes[path];
    const sent = typeof init.body === 'string' ? JSON.parse(init.body) : undefined;
    return json(200, typeof route === 'function' ? route(init.method ?? 'GET', sent) : route);
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}
