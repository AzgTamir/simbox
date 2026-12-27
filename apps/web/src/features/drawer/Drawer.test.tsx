import { StatusCodes } from 'http-status-codes';
import { type DeviceItem, type ItemDetailDto, ObjectKind } from '@simbox/contracts';
import { type QueryClient } from '@tanstack/react-query';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act, useEffect } from 'react';
import { keys } from '../../api/keys';
import { ATLAS01_DETAIL } from '../../test/fixtures';
import { json, stubApi, stubFetchWith } from '../../test/fetchStubs';
import { renderWithLab } from '../../test/renderWithLab';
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
      <OpenOnMount />
      <Drawer />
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
  });

  it('is view only: no Edit, no Take out of rack, no Unplug or Connect', async () => {
    stubApi({ '/api/items/device/d1': ATLAS01_DETAIL });
    renderDrawer();
    expect(await screen.findByText('Dell PowerEdge R650')).toBeInTheDocument();
    for (const name of ['Edit', 'Take out of rack', 'Move…', 'Unplug', 'Connect…'])
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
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
    stubFetchWith(async () => json(StatusCodes.INTERNAL_SERVER_ERROR, { code: 'INTERNAL', message: 'down' }));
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

  it('has an Open in Sima button that does nothing yet', async () => {
    stubApi({ '/api/items/device/d1': ATLAS01_DETAIL });
    renderDrawer();
    const button = await screen.findByRole('button', { name: 'Open in Sima' });
    const before = window.location.href;
    await userEvent.click(button);
    expect(window.location.href).toBe(before);
    expect(screen.getByRole('heading', { level: 2, name: 'sim-atlas-01' })).toBeInTheDocument();
  });
});
