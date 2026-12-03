import { toUsbAttachment, toUsbPort } from './usb-port.mapper';

const YUBIKEY = { manufacture: 'Yubico', product: 'YubiKey 5 NFC', serialNumber: 'YK-23011', usb: '1-1.1' };

describe('USB port mapper', () => {
  it('treats a port without attachments as free, and names it from its own fields', () => {
    expect(toUsbPort({ portNumber: 3 }, 2)).toEqual({ port: '3', attachments: [] });
    expect(toUsbPort({ name: 'USB-A 1', attachments: [] }, 0)).toEqual({ port: 'USB-A 1', attachments: [] });
  });

  it('falls back to the place in the list when the port has no name or number', () => {
    expect(toUsbPort({ speed: 'usb3' }, 4).port).toBe('5');
  });

  it('lists every USB device attached to a port, with its four fields', () => {
    const second = { manufacture: 'FTDI', product: 'FT232R', serialNumber: 'FT-4471', usb: '1-1.2' };
    expect(toUsbPort({ portNumber: 1, attachments: [YUBIKEY, second] }, 0).attachments).toEqual([YUBIKEY, second]);
  });

  it('leaves a field SIMS left out empty, and never shows anything else', () => {
    expect(toUsbAttachment({ product: 'Flash drive', extra: 'x' } as never)).toEqual({
      product: 'Flash drive',
      manufacture: '',
      serialNumber: '',
      usb: '',
    });
  });
});
