import { ObjectKind, Placement, type SearchRowDto } from '@simbox/contracts';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useNavigate } from 'react-router';
import { json, renderWithLab } from '../../test/renderWithLab';
import { CarryProvider } from '../carry/CarryProvider';
import { DrawerProvider } from '../drawer/DrawerProvider';
import { SearchPage } from './SearchPage';
import { SEARCH_TYPING_PAUSE_MS } from './useSearchFiltersInUrl';

const row = (id: string, name: string, kind = ObjectKind.Device): SearchRowDto => ({
  id,
  kind,
  name,
  hardwareModelId: null,
  projectId: 'p1',
  placement: Placement.Racked,
  where: 'Haifa Lab · DC-1 · R01 · U33',
  networkIds: [],
  tagIds: [],
  connectionCount: 0,
  canEdit: true,
});
const ROWS = [row('d1', 'sim-atlas-01'), row('d3', 'sim-atlas-03'), row('sw9', 'mk-3f-01', ObjectKind.OfficeSwitch)];

describe('SearchPage', () => {
  it('updates the results while you type', async () => {
    // Rooms and models are empty lists; search matches names on q.
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        const u = new URL(url, 'http://localhost');
        if (u.pathname !== '/api/search') return json(200, []);
        const rows = ROWS.filter((r) => r.name.includes(u.searchParams.get('q') ?? ''));
        return json(200, { rows, total: rows.length });
      }),
    );
    renderWithLab(
      <DrawerProvider>
        <CarryProvider>
          <SearchPage />
        </CarryProvider>
      </DrawerProvider>,
      { route: '/search' },
    );
    const results = () => document.querySelector('#results') as HTMLElement;
    await waitFor(() => expect(results()).toBeInTheDocument());
    expect(within(results()).getByRole('button', { name: 'mk-3f-01' })).toBeInTheDocument();

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'atlas-03');
    await waitFor(() => expect(within(results()).queryByRole('button', { name: 'mk-3f-01' })).not.toBeInTheDocument());
    expect(within(results()).getByRole('button', { name: 'sim-atlas-03' })).toBeInTheDocument();
    expect(screen.getByText('/search?q=atlas-03')).toBeInTheDocument();
  });

  it('takes its text from the URL, also when the URL changes some other way', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        new URL(url, 'http://localhost').pathname === '/api/search'
          ? json(200, { rows: ROWS, total: 3 })
          : json(200, []),
      ),
    );
    function Jump() {
      const go = useNavigate();
      return <button onClick={() => go('/search?q=mk-3f')}>jump</button>;
    }
    renderWithLab(
      <DrawerProvider>
        <CarryProvider>
          <SearchPage />
          <Jump />
        </CarryProvider>
      </DrawerProvider>,
      { route: '/search?q=atlas' },
    );
    const box = await screen.findByRole('searchbox', { name: 'Search' });
    expect(box).toHaveValue('atlas');
    await userEvent.type(box, 'zzz');
    await userEvent.click(screen.getByRole('button', { name: 'jump' }));
    await waitFor(() => expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('mk-3f'));
  });

  it('keeps the text box (and what was typed) when the results for it fail to load', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        const u = new URL(url, 'http://localhost');
        if (u.pathname !== '/api/search') return json(200, []);
        if (u.searchParams.get('q')) return json(500, { code: 'INTERNAL', message: 'Search is down.' });
        return json(200, { rows: ROWS, total: 3 });
      }),
    );
    renderWithLab(
      <DrawerProvider>
        <CarryProvider>
          <SearchPage />
        </CarryProvider>
      </DrawerProvider>,
      { route: '/search' },
    );
    const box = await screen.findByRole('searchbox', { name: 'Search' });
    await userEvent.type(box, 'atlas');
    expect(await screen.findByRole('heading', { level: 1, name: /Couldn't load search/ })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('atlas');
  });

  it('still follows the URL after a push that changed nothing (typed and erased again)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        new URL(url, 'http://localhost').pathname === '/api/search'
          ? json(200, { rows: ROWS, total: 3 })
          : json(200, []),
      ),
    );
    function Jump() {
      const go = useNavigate();
      return (
        <>
          <button onClick={() => go('/search?q=mk-3f')}>to mk</button>
          <button onClick={() => go('/search?q=atlas')}>to atlas</button>
        </>
      );
    }
    renderWithLab(
      <DrawerProvider>
        <CarryProvider>
          <SearchPage />
          <Jump />
        </CarryProvider>
      </DrawerProvider>,
      { route: '/search?q=atlas' },
    );
    const box = () => screen.getByRole('searchbox', { name: 'Search' });
    await screen.findByRole('searchbox', { name: 'Search' });
    await userEvent.type(box(), 'x{Backspace}');
    await new Promise((r) => setTimeout(r, SEARCH_TYPING_PAUSE_MS + 100)); // the push of the unchanged text happens here
    expect(box()).toHaveValue('atlas');
    await userEvent.click(screen.getByRole('button', { name: 'to mk' }));
    await waitFor(() => expect(box()).toHaveValue('mk-3f'));
    await userEvent.click(screen.getByRole('button', { name: 'to atlas' }));
    await waitFor(() => expect(box()).toHaveValue('atlas'));
  });
});
