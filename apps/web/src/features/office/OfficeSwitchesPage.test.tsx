import { ObjectKind, type OfficeSwitchCardDto } from '@simbox/contracts';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { stubApi } from '../../test/fetchStubs';
import { renderWithLab } from '../../test/renderWithLab';
import { DrawerProvider } from '../drawer/DrawerProvider';
import { OfficeSwitchesPage } from './OfficeSwitchesPage';

const CARD: OfficeSwitchCardDto = {
  switch: {
    id: 'os1',
    kind: ObjectKind.OfficeSwitch,
    name: 'mk-3f-01',
    hardwareModelId: null,
    ip: '10.60.3.2',
    portCount: 26,
  },
  connected: [
    {
      portNumber: 5,
      device: {
        access: 'full',
        data: { id: 'd1', kind: ObjectKind.Device, name: 'laptop-sim-01', hardwareModelId: null },
      },
      devicePortName: 'eth0',
    },
    {
      portNumber: 7,
      device: {
        access: 'restricted',
        data: { id: 'd9', kind: ObjectKind.Device, owner: 'omer.l', centers: [], tags: [] },
      },
      devicePortName: null,
    },
  ],
};

const OTHER: OfficeSwitchCardDto = {
  switch: { ...CARD.switch, id: 'os2', name: 'mk-1f-02', ip: '10.60.1.4', portCount: 8 },
  connected: [
    {
      portNumber: 2,
      device: {
        access: 'full',
        data: { id: 'd2', kind: ObjectKind.Device, name: 'printer-1f', hardwareModelId: null },
      },
      devicePortName: 'lan',
    },
  ],
};

const cardOf = async (name: string) => (await screen.findByRole('button', { name })).closest('article') as HTMLElement;

const page = (cards: OfficeSwitchCardDto[]) => {
  stubApi({ '/api/office-switches': cards });
  return renderWithLab(
    <DrawerProvider>
      <OfficeSwitchesPage />
    </DrawerProvider>,
  );
};

describe('OfficeSwitchesPage', () => {
  it('shows each office switch with its port map and no room', async () => {
    page([CARD]);
    const card = (await screen.findByRole('button', { name: 'mk-3f-01' })).closest('article') as HTMLElement;
    expect(card).toHaveTextContent('10.60.3.2');
    expect(card).toHaveTextContent('2/26');
    const rows = within(card).getAllByRole('row');
    expect(rows[1]).toHaveTextContent('5');
    expect(within(rows[1]).getByRole('button', { name: 'laptop-sim-01' })).toBeInTheDocument();
    expect(rows[1]).toHaveTextContent('eth0');
    expect(rows[2]).toHaveTextContent('Restricted');
    expect(within(card).queryByRole('button', { name: /disconnect|move/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Office switches');
  });

  it('says so when there are none, and offers no way to add one', async () => {
    page([]);
    expect(await screen.findByText('No office switches yet.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '+ Office switch' })).not.toBeInTheDocument();
  });

  describe('search', () => {
    const search = () => screen.findByRole('searchbox', { name: 'Search office switches' });

    it('keeps the switches whose name or IP matches, with all their ports', async () => {
      page([CARD, OTHER]);
      await userEvent.type(await search(), '10.60.1');
      expect(await cardOf('mk-1f-02')).toHaveTextContent('printer-1f');
      expect(screen.queryByRole('button', { name: 'mk-3f-01' })).not.toBeInTheDocument();
      expect(screen.getByText('1 of 2 office switches')).toBeInTheDocument();
    });

    it('finds a switch by a device plugged into it, and shows only that row', async () => {
      page([CARD, OTHER]);
      await userEvent.type(await search(), 'LAPTOP');
      const card = await cardOf('mk-3f-01');
      expect(within(card).getAllByRole('row')).toHaveLength(2);
      expect(within(card).getByRole('button', { name: 'laptop-sim-01' })).toBeInTheDocument();
      expect(card).toHaveTextContent('2/26');
      expect(screen.queryByRole('button', { name: 'mk-1f-02' })).not.toBeInTheDocument();
    });

    it('never matches a hidden device, and says when nothing matches', async () => {
      page([CARD, OTHER]);
      await userEvent.type(await search(), 'omer');
      expect(await screen.findByText('No office switch or plugged-in device matches “omer”.')).toBeInTheDocument();
      expect(screen.queryByRole('article')).not.toBeInTheDocument();
      await userEvent.clear(await search());
      expect(await cardOf('mk-3f-01')).toBeInTheDocument();
      expect(await cardOf('mk-1f-02')).toBeInTheDocument();
      expect(screen.queryByText(/matches|of 2 office switches/)).not.toBeInTheDocument();
    });
  });
});
