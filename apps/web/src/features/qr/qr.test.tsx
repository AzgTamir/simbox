import { type ItemDetailDto, ObjectKind, Placement, RackFace } from '@simbox/contracts';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ATLAS01_DETAIL } from '../../test/fixtures';
import { stubApi } from '../../test/fetchStubs';
import { renderWithLab } from '../../test/renderWithLab';
import { Drawer } from '../drawer/Drawer';
import { DrawerProvider } from '../drawer/DrawerProvider';
import { itemShareUrl } from '../drawer/itemShareUrl';

const at = (placement: Partial<ItemDetailDto['placement']>): ItemDetailDto => ({
  ...ATLAS01_DETAIL,
  placement: { ...ATLAS01_DETAIL.placement, ...placement },
});

describe('item share address', () => {
  const origin = 'https://simbox.test';
  const id = ATLAS01_DETAIL.item.id;

  it('opens a racked item in its room, on its rack face, with the item open', () => {
    const url = new URL(
      itemShareUrl(
        at({
          placement: Placement.Racked,
          site: { id: 's1', name: 'Haifa Lab' },
          room: { id: 'r1', name: 'DC-1' },
          elevation: { ...(ATLAS01_DETAIL.placement.elevation ?? ({} as never)), face: RackFace.Rear },
        }),
        origin,
      ),
    );
    expect(url.pathname).toBe('/sites');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      site: 's1',
      room: 'r1',
      face: 'rear',
      item: `${ObjectKind.Device}:${id}`,
    });
  });

  it('opens other items on the page that lists them', () => {
    expect(itemShareUrl(at({ placement: Placement.Floating, site: null, room: null }), origin)).toBe(
      `${origin}/floating?item=${ObjectKind.Device}%3A${id}`,
    );
    expect(itemShareUrl(at({ placement: Placement.Office }), origin)).toContain('/office-switches?');
  });

  it('leaves the face out for the front, and falls back to search when the room is unknown', () => {
    expect(new URL(itemShareUrl(ATLAS01_DETAIL, origin)).searchParams.has('face')).toBe(false);
    expect(new URL(itemShareUrl(at({ room: null }), origin)).pathname).toBe('/search');
    expect(new URL(itemShareUrl(at({ placement: Placement.Unplaced }), origin)).pathname).toBe('/search');
  });
});

describe('item QR code', () => {
  it('shows a QR code for the item address, with print and download', async () => {
    stubApi({ '/api/items/device/d1': ATLAS01_DETAIL });
    renderWithLab(
      <DrawerProvider>
        <Drawer />
      </DrawerProvider>,
      { route: '/floating?item=device:d1' },
    );
    expect(await screen.findByRole('heading', { level: 2, name: 'sim-atlas-01' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'QR code' }));
    const dialog = await screen.findByRole('dialog', { name: 'QR code' });
    expect(dialog.querySelector('svg')).not.toBeNull();
    expect(dialog).toHaveTextContent('item=device%3Ad1');
    expect(screen.getByRole('button', { name: 'Print label' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download SVG' })).toBeInTheDocument();
  });
});
