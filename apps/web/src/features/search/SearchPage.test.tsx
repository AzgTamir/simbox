import { StatusCodes } from 'http-status-codes';
import { ObjectKind, Placement, type SearchRowDto } from '@simbox/contracts';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useNavigate } from 'react-router';
import { json, stubFetchWith } from '../../test/fetchStubs';
import { renderWithLab } from '../../test/renderWithLab';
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
});
const ROWS = [row('d1', 'sim-atlas-01'), row('d3', 'sim-atlas-03'), row('sw9', 'mk-3f-01', ObjectKind.OfficeSwitch)];

describe('SearchPage', () => {
  it('updates the results while you type', async () => {
    // Rooms and models are empty lists; search matches names on q.
    stubFetchWith(async (url: string) => {
      const u = new URL(url, 'http://localhost');
      if (u.pathname !== '/api/search') return json(StatusCodes.OK, []);
      const rows = ROWS.filter((r) => r.name.includes(u.searchParams.get('q') ?? ''));
      return json(StatusCodes.OK, { rows, total: rows.length });
    });
    renderWithLab(
      <DrawerProvider>
        <SearchPage />
      </DrawerProvider>,
      { route: '/search' },
    );
    const results = () => document.querySelector('#results') as HTMLElement;
    await waitFor(() => expect(results()).toBeInTheDocument());
    expect(within(results()).getByRole('button', { name: 'mk-3f-01' })).toBeInTheDocument();

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'atlas-03');
    await waitFor(() => expect(within(results()).queryByRole('button', { name: 'mk-3f-01' })).not.toBeInTheDocument());
    expect(within(results()).getByRole('button', { name: 'sim-atlas-03' })).toBeInTheDocument();
    expect(await screen.findByText('/search?q=atlas-03')).toBeInTheDocument();
  });

  it('takes its text from the URL, also when the URL changes some other way', async () => {
    stubFetchWith(async (url: string) =>
      new URL(url, 'http://localhost').pathname === '/api/search'
        ? json(StatusCodes.OK, { rows: ROWS, total: 3 })
        : json(StatusCodes.OK, []),
    );
    function Jump() {
      const go = useNavigate();
      return <button onClick={() => go('/search?q=mk-3f')}>jump</button>;
    }
    renderWithLab(
      <DrawerProvider>
        <SearchPage />
        <Jump />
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
    stubFetchWith(async (url: string) => {
      const u = new URL(url, 'http://localhost');
      if (u.pathname !== '/api/search') return json(StatusCodes.OK, []);
      if (u.searchParams.get('q'))
        return json(StatusCodes.INTERNAL_SERVER_ERROR, { code: 'INTERNAL', message: 'Search is down.' });
      return json(StatusCodes.OK, { rows: ROWS, total: 3 });
    });
    renderWithLab(
      <DrawerProvider>
        <SearchPage />
      </DrawerProvider>,
      { route: '/search' },
    );
    const box = await screen.findByRole('searchbox', { name: 'Search' });
    await userEvent.type(box, 'atlas');
    expect(await screen.findByRole('heading', { level: 1, name: /Couldn't load search/ })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('atlas');
  });

  it('still follows the URL after a push that changed nothing (typed and erased again)', async () => {
    stubFetchWith(async (url: string) =>
      new URL(url, 'http://localhost').pathname === '/api/search'
        ? json(StatusCodes.OK, { rows: ROWS, total: 3 })
        : json(StatusCodes.OK, []),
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
        <SearchPage />
        <Jump />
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
