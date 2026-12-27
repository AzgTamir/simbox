import { type UsbPortItem, type UsbSwitchItem } from '@simbox/contracts';

/** Demo USB switches. Ids are fixed so tests can find them. */
export const USB_SWITCH_IDS = {
  hubLab1: '5b0de000-0000-4000-8000-00e000000001',
  hubLab2: '5b0de000-0000-4000-8000-00e000000002',
  hubQa: '5b0de000-0000-4000-8000-00e000000003',
} as const;

export const fakeUsbSwitches: UsbSwitchItem[] = [
  { id: USB_SWITCH_IDS.hubLab1, name: 'usb-lab-01', ip: '10.40.1.21', type: 'USB 3.0 16-port', creator: 'itzik.b' },
  { id: USB_SWITCH_IDS.hubLab2, name: 'usb-lab-02', ip: '10.40.1.22', type: 'USB 3.0 16-port', creator: 'itzik.b' },
  { id: USB_SWITCH_IDS.hubQa, name: 'usb-qa-01', ip: '10.40.2.5', type: 'USB 2.0 8-port', creator: 'noa.s' },
];

/** The client id SIMS gives each port, e.g. lab1-p03. */
const client = (hub: string, port: number) => `${hub}-p${String(port).padStart(2, '0')}`;

const freePorts = (hub: string, from: number, to: number): UsbPortItem[] =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ portNumber: from + i, clientId: client(hub, from + i) }));

/** usbSwitchId → its ports, the way SIMS sends them. Only ports with something plugged in have `attachments`. */
export const fakeUsbPorts: Record<string, UsbPortItem[]> = {
  [USB_SWITCH_IDS.hubLab1]: [
    {
      portNumber: 1,
      clientId: client('lab1', 1),
      attachments: [
        { manufacture: 'Yubico', product: 'YubiKey 5 NFC', serialNumber: 'YK-23011', usb: '1-1.1' },
        { manufacture: 'Identiv', product: 'SCR3310 Smart Card Reader', serialNumber: 'SCR-118', usb: '1-1.2' },
      ],
    },
    { portNumber: 2, clientId: client('lab1', 2) },
    {
      portNumber: 3,
      clientId: client('lab1', 3),
      attachments: [{ manufacture: 'FTDI', product: 'FT232R USB UART', serialNumber: 'FT-4471', usb: '1-3' }],
    },
    ...freePorts('lab1', 4, 16),
  ],
  [USB_SWITCH_IDS.hubLab2]: freePorts('lab2', 1, 16),
  [USB_SWITCH_IDS.hubQa]: [
    {
      portNumber: 1,
      clientId: client('qa', 1),
      attachments: [{ manufacture: 'Thales', product: 'Sentinel HASP HL', serialNumber: 'HASP-0042', usb: '2-1' }],
    },
    {
      portNumber: 2,
      clientId: client('qa', 2),
      attachments: [{ manufacture: 'SanDisk', product: 'Ultra Fit 64GB', serialNumber: 'SD-9921', usb: '2-2' }],
    },
    ...freePorts('qa', 3, 8),
  ],
};
