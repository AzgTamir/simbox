import { type MeDto, type ReferenceDto } from '@simbox/contracts';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { type ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { keys } from '../api/keys';
import { createQueryClient } from '../app/queryClient';
import { LabProvider } from '../lab/LabContext';
import { SchemeProvider } from '../theme/SchemeProvider';
import { ToastProvider } from '../ui/toasts/ToastProvider';
import { ME, REF } from './fixtures';

interface Options {
  ref?: ReferenceDto;
  me?: MeDto;
  route?: string;
  floating?: unknown[];
  /** Fill the cache before the first render, e.g. an item that was opened before. */
  seed?: (qc: QueryClient) => void;
}

/** Renders inside the app's providers with the lookups already loaded, so no network is needed for them. */
export function renderWithLab(ui: ReactElement, opts: Options = {}) {
  const qc = createQueryClient();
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
