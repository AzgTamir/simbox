import { ObjectKind, Placement, type SearchRowDto } from '@simbox/contracts';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { json, renderWithLab } from '../../test/renderWithLab';
import { CarryProvider } from '../carry/CarryProvider';
import { DrawerProvider } from '../drawer/DrawerProvider';
import { SearchPage } from './SearchPage';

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
});
