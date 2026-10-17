import { type ConnectOptionsDto, type DeviceItem, ObjectKind, type PortLink, PortType } from '@simbox/contracts';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ATLAS01_DETAIL } from '../../test/fixtures';
import { renderWithLab, stubApi } from '../../test/renderWithLab';
import { ConnectDialog } from './ConnectDialog';

const device = ATLAS01_DETAIL.item as DeviceItem;
const OPTIONS: ConnectOptionsDto = {
  note: 'Same room only.',
  switches: [
    {
      id: 'sw1',
      kind: ObjectKind.DcSwitch,
      name: 'dc-sw-r01',
      roomName: 'DC-1',
      freePorts: [
        { portNumber: 3, type: PortType.Rj45 },
        { portNumber: 4, type: PortType.Rj45 },
      ],
    },
    {
      id: 'sw2',
      kind: ObjectKind.DcSwitch,
      name: 'dc-sw-r02',
      roomName: 'DC-1',
      freePorts: [{ portNumber: 9, type: PortType.Sfp }],
    },
  ],
};

describe('ConnectDialog', () => {
  it('offers the first free port of whichever switch you pick, and connects that one', async () => {
    const sent: PortLink[] = [];
    stubApi({
      '/api/devices/d1/connect-options': OPTIONS,
      '/api/connections': (_m: string, body: PortLink) => {
        sent.push(body);
        return null;
      },
    });
    renderWithLab(<ConnectDialog device={device} port={device.ports[0]} onClose={() => undefined} />);
    await screen.findByLabelText('Switch');
    const dialog = screen.getByRole('dialog');
    const port = () => within(dialog).getByLabelText('Switch port') as HTMLSelectElement;
    expect(port().value).toBe('3');

    await userEvent.selectOptions(within(dialog).getByLabelText('Switch'), 'sw2');
    expect(port().value).toBe('9');
    expect(within(port()).getAllByRole('option')).toHaveLength(1);

    await userEvent.selectOptions(within(dialog).getByLabelText('Switch'), 'sw1');
    expect(port().value).toBe('3');
    await userEvent.selectOptions(port(), '4');
    await userEvent.selectOptions(within(dialog).getByLabelText('Switch'), 'sw2');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Connect' }));

    expect(await screen.findByText(/connected to dc-sw-r02 port 9/)).toBeInTheDocument();
    expect(sent).toEqual([
      {
        deviceId: 'd1',
        devicePortNumber: 1,
        switchKind: ObjectKind.DcSwitch,
        switchId: 'sw2',
        switchPortNumber: 9,
        networkId: 'n1',
      },
    ]);
  });
});
