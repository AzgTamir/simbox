import { type DeviceItem, type ItemDetailDto, ObjectKind, type UpdateItemRequest } from '@simbox/contracts';
import { type QueryClient } from '@tanstack/react-query';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act, useEffect } from 'react';
import { keys } from '../../api/keys';
import { ATLAS01_DETAIL, REF } from '../../test/fixtures';
import { json, renderWithLab, stubApi } from '../../test/renderWithLab';
import { CarryProvider } from '../carry/CarryProvider';
import { Drawer } from './Drawer';
import { DrawerProvider, useDrawer } from './DrawerProvider';

function OpenOnMount() {
  const { open } = useDrawer();
  useEffect(() => {
    open(ObjectKind.Device, 'd1', 'sim-atlas-01');
  }, [open]);
  return null;
}

function renderDrawer(seed?: Parameters<typeof renderWithLab>[1]) {
  return renderWithLab(
    <DrawerProvider>
      <CarryProvider>
        <OpenOnMount />
        <Drawer />
      </CarryProvider>
    </DrawerProvider>,
    seed,
  );
}

const field = (label: string) => {
  const dt = within(document.querySelector('#drawer dl.meta') as HTMLElement).getByText(label, { selector: 'dt' });
  return dt.parentElement?.querySelector('dd') as HTMLElement;
};

describe('Drawer', () => {
  it('shows one device: one heading, its facts and its ports', async () => {
    stubApi({ '/api/items/device/d1': ATLAS01_DETAIL });
    renderDrawer();
    expect(await screen.findByText('Dell PowerEdge R650')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'sim-atlas-01' })).toBeInTheDocument();
    expect(document.querySelectorAll('#drawer h2')).toHaveLength(1);
    expect(field('Hardware model').textContent).toBe('Dell PowerEdge R650');
    expect(field('Where')).toHaveTextContent('R01 · U10');
    expect(field('Tags')).toHaveTextContent('gpu');
    expect(screen.getByRole('button', { name: 'dc-sw-r01' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Take out of rack' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Unplug' })).toBeInTheDocument();
  });

  it('stays open after Edit → Save and shows the new tag', async () => {
    const patches: UpdateItemRequest[] = [];
    let detail: ItemDetailDto = ATLAS01_DETAIL;
    stubApi({
      '/api/items/device/d1': (method: string, body: UpdateItemRequest) => {
        if (method === 'PATCH') {
          patches.push(body);
          const item = detail.item as DeviceItem;
          detail = { ...detail, item: { ...item, tagIds: body.tagIds ?? item.tagIds } };
        }
        return detail;
      },
      '/api/tags': (_m: string, body: { name: string }) => ({ id: 't-new', name: body.name }),
      '/api/reference': { ...REF, tags: [...REF.tags, { id: 't-new', name: 'burn-in' }] },
    });
    renderDrawer();
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    const dialog = screen.getByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText('New tag name'), 'burn-in');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add tag' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(patches).toEqual([{ tagIds: ['t1', 't-new'] }]);
    expect(document.querySelector('#drawer')).toBeInTheDocument();
    await waitFor(() => expect(field('Tags')).toHaveTextContent('burn-in'));
    expect(await screen.findByText('sim-atlas-01 saved.')).toBeInTheDocument();
  });

  it('opens an item seen before with its cached data at once, then refreshes it in the background', async () => {
    const seed = { seed: (qc: QueryClient) => qc.setQueryData(keys.item(ObjectKind.Device, 'd1'), ATLAS01_DETAIL) };
    const renamed: ItemDetailDto = {
      ...ATLAS01_DETAIL,
      item: { ...(ATLAS01_DETAIL.item as DeviceItem), name: 'sim-atlas-01b' },
    };
    stubApi({ '/api/items/device/d1': renamed });
    renderDrawer(seed);
    // No skeleton in between: the old copy is on screen on the first render.
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'sim-atlas-01' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 2, name: 'sim-atlas-01b' })).toBeInTheDocument();
  });

  it('says so when the refresh finds the item gone, instead of keeping the old copy', async () => {
    const seed = { seed: (qc: QueryClient) => qc.setQueryData(keys.item(ObjectKind.Device, 'd1'), ATLAS01_DETAIL) };
    stubApi({});
    renderDrawer(seed);
    expect(await screen.findByText("Couldn't load sim-atlas-01")).toBeInTheDocument();
    expect(screen.queryByText('Dell PowerEdge R650')).not.toBeInTheDocument();
  });

  it('keeps the item on screen when a refresh fails, says so, and drops the notice once a retry works', async () => {
    const seed = { seed: (qc: QueryClient) => qc.setQueryData(keys.item(ObjectKind.Device, 'd1'), ATLAS01_DETAIL) };
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json(500, { code: 'INTERNAL', message: 'down' })),
    );
    const { qc } = renderDrawer(seed);
    expect(await screen.findByText(/Couldn't refresh this/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Showing the last data from');
    expect(field('Hardware model').textContent).toBe('Dell PowerEdge R650');

    stubApi({ '/api/items/device/d1': ATLAS01_DETAIL });
    await act(async () => {
      await qc.refetchQueries({ queryKey: keys.item(ObjectKind.Device, 'd1') });
    });
    await waitFor(() => expect(screen.queryByText(/Couldn't refresh this/)).not.toBeInTheDocument());
    expect(field('Hardware model').textContent).toBe('Dell PowerEdge R650');
  });
});
