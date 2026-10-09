import { type DeviceItem, type ItemDetailDto, ObjectKind, type UpdateItemRequest } from '@simbox/contracts';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect } from 'react';
import { ATLAS01_DETAIL, REF } from '../../test/fixtures';
import { renderWithLab, stubApi } from '../../test/renderWithLab';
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

function renderDrawer() {
  return renderWithLab(
    <DrawerProvider>
      <CarryProvider>
        <OpenOnMount />
        <Drawer />
      </CarryProvider>
    </DrawerProvider>,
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
});
