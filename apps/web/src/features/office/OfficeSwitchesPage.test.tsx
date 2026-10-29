import { ObjectKind, type OfficeSwitchCardDto } from '@simbox/contracts';
import { screen, within } from '@testing-library/react';
import { CAPS } from '../../test/fixtures';
import { renderWithLab, stubApi } from '../../test/renderWithLab';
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

const page = (cards: OfficeSwitchCardDto[], caps = CAPS) => {
  stubApi({ '/api/office-switches': cards });
  return renderWithLab(
    <DrawerProvider>
      <OfficeSwitchesPage />
    </DrawerProvider>,
    { caps },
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
});
