import { type UsbPortDto, type UsbSwitchDto } from '@simbox/contracts';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { stubApi } from '../../test/fetchStubs';
import { renderWithLab } from '../../test/renderWithLab';
import { UsbSwitchesPage } from './UsbSwitchesPage';

const LAB: UsbSwitchDto = { id: 'u1', name: 'usb-lab-01', ip: '10.40.1.21', type: 'USB 3.0', creator: 'itzik.b' };
const QA: UsbSwitchDto = { id: 'u2', name: 'usb-qa-01', ip: '10.40.2.5', type: 'USB 2.0', creator: 'noa.s' };

const PORTS: UsbPortDto[] = [
  {
    portNumber: '1',
    clientId: 'lab1-p01',
    attachments: [
      { product: 'YubiKey 5 NFC', manufacture: 'Yubico', serialNumber: 'YK-23011', usb: '1-1.1' },
      { product: 'Smart card reader', manufacture: '', serialNumber: 'SCR-118', usb: '1-1.2' },
    ],
  },
  { portNumber: '2', clientId: 'lab1-p02', attachments: [] },
];

const page = (switches: UsbSwitchDto[], ports: unknown = PORTS) => {
  stubApi({ '/api/usb-switches': switches, '/api/usb-switches/u1/ports': ports });
  return renderWithLab(<UsbSwitchesPage />);
};

const cardOf = async (name: string) => screen.findByRole('article', { name });

describe('UsbSwitchesPage', () => {
  it('lists each USB switch with its IP, type and creator', async () => {
    page([LAB, QA]);
    const card = await cardOf('usb-lab-01');
    expect(card).toHaveTextContent('10.40.1.21 · USB 3.0 · created by itzik.b');
    expect(await cardOf('usb-qa-01')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('USB switches');
  });

  it('shows each port with its client id, and every USB device on it, when you open a switch', async () => {
    page([LAB]);
    const card = await cardOf('usb-lab-01');
    expect(within(card).queryByRole('table')).not.toBeInTheDocument();
    await userEvent.click(within(card).getByRole('button', { name: 'Show ports' }));
    const rows = await within(card).findAllByRole('row');
    expect(rows).toHaveLength(4);
    expect(
      within(rows[0])
        .getAllByRole('columnheader')
        .map((h) => h.textContent),
    ).toEqual(['Port', 'Client ID', 'Product', 'Manufacturer', 'Serial number', 'USB']);
    expect(
      within(rows[1])
        .getAllByRole('cell')
        .map((c) => c.textContent),
    ).toEqual(['1', 'lab1-p01', 'YubiKey 5 NFC', 'Yubico', 'YK-23011', '1-1.1']);
    expect(
      within(rows[2])
        .getAllByRole('cell')
        .map((c) => c.textContent),
    ).toEqual(['Smart card reader', '—', 'SCR-118', '1-1.2']);
    expect(rows[3]).toHaveTextContent('2lab1-p02Free');
    expect(card).toHaveTextContent('1/2');
    expect(within(card).getByRole('button', { name: 'Hide ports' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('finds switches by name, IP, type or creator', async () => {
    page([LAB, QA]);
    const search = await screen.findByRole('searchbox', { name: 'Search USB switches' });
    await userEvent.type(search, 'noa');
    expect(await cardOf('usb-qa-01')).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'usb-lab-01' })).not.toBeInTheDocument();
    expect(screen.getByText('1 of 2 USB switches')).toBeInTheDocument();
    await userEvent.clear(search);
    await userEvent.type(search, 'zzz');
    expect(await screen.findByText('No USB switch matches “zzz”.')).toBeInTheDocument();
  });

  it('leaves out what a switch is missing, and shows a dash for a missing client id', async () => {
    page([{ ...LAB, ip: '', creator: '' }], [{ portNumber: '9', clientId: '', attachments: [] }]);
    const card = await cardOf('usb-lab-01');
    expect(card).toHaveTextContent('no IP · USB 3.0');
    expect(card).not.toHaveTextContent('created by');
    await userEvent.click(within(card).getByRole('button', { name: 'Show ports' }));
    const rows = await within(card).findAllByRole('row');
    expect(rows[1]).toHaveTextContent('9—Free');
    expect(card).toHaveTextContent('0/1');
  });

  it('says so when a switch has no ports', async () => {
    page([LAB], []);
    const card = await cardOf('usb-lab-01');
    await userEvent.click(within(card).getByRole('button', { name: 'Show ports' }));
    expect(await within(card).findByText('This USB switch has no ports.')).toBeInTheDocument();
  });

  it("says when the ports couldn't load, and offers to try again", async () => {
    stubApi({ '/api/usb-switches': [LAB] });
    renderWithLab(<UsbSwitchesPage />);
    const card = await cardOf('usb-lab-01');
    await userEvent.click(within(card).getByRole('button', { name: 'Show ports' }));
    expect(await within(card).findByText("Couldn't load the ports")).toBeInTheDocument();
    expect(within(card).getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('hides the ports again', async () => {
    page([LAB]);
    const card = await cardOf('usb-lab-01');
    await userEvent.click(within(card).getByRole('button', { name: 'Show ports' }));
    await within(card).findAllByRole('row');
    await userEvent.click(within(card).getByRole('button', { name: 'Hide ports' }));
    expect(within(card).queryByRole('table')).not.toBeInTheDocument();
  });

  it('says so when there are none', async () => {
    page([]);
    expect(await screen.findByText('No USB switches yet.')).toBeInTheDocument();
  });
});
