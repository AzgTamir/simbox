import { type UsbPortDto, type UsbSwitchDto } from '@simbox/contracts';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithLab, stubApi } from '../../test/renderWithLab';
import { UsbSwitchesPage } from './UsbSwitchesPage';

const LAB: UsbSwitchDto = { id: 'u1', name: 'usb-lab-01', ip: '10.40.1.21', type: 'USB 3.0', creator: 'itzik.b' };
const QA: UsbSwitchDto = { id: 'u2', name: 'usb-qa-01', ip: '10.40.2.5', type: 'USB 2.0', creator: 'noa.s' };

const PORTS: UsbPortDto[] = [
  {
    port: '1',
    attachments: [
      { product: 'YubiKey 5 NFC', manufacture: 'Yubico', serialNumber: 'YK-23011', usb: '1-1.1' },
      { product: 'Smart card reader', manufacture: '', serialNumber: 'SCR-118', usb: '1-1.2' },
    ],
  },
  { port: '2', attachments: [] },
];

const page = (switches: UsbSwitchDto[]) => {
  stubApi({ '/api/usb-switches': switches, '/api/usb-switches/u1/ports': PORTS });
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

  it('shows every USB device on each connected port when you open a switch', async () => {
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
    ).toEqual(['Port', 'Product', 'Manufacturer', 'Serial number', 'USB']);
    expect(
      within(rows[1])
        .getAllByRole('cell')
        .map((c) => c.textContent),
    ).toEqual(['1', 'YubiKey 5 NFC', 'Yubico', 'YK-23011', '1-1.1']);
    expect(
      within(rows[2])
        .getAllByRole('cell')
        .map((c) => c.textContent),
    ).toEqual(['Smart card reader', '—', 'SCR-118', '1-1.2']);
    expect(rows[3]).toHaveTextContent('2Free');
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

  it('says so when there are none', async () => {
    page([]);
    expect(await screen.findByText('No USB switches yet.')).toBeInTheDocument();
  });
});
