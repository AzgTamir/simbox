import { toUsbAttachment, toUsbPort } from './usb-port.mapper';

const YUBIKEY = { manufacture: 'Yubico', product: 'YubiKey 5 NFC', serialNumber: 'YK-23011', usb: '1-1.1' };

describe('USB port mapper', () => {
  it('keeps the port number and client id, and treats a port without attachments as free', () => {
    expect(toUsbPort({ portNumber: 3, clientId: 'cl-1003' }, 2)).toEqual({
      portNumber: '3',
      clientId: 'cl-1003',
      attachments: [],
    });
    expect(toUsbPort({ portNumber: '4', clientId: 'cl-1004', attachments: [] }, 3).attachments).toEqual([]);
  });

  it('falls back to the place in the list when SIMS leaves the port number out, and to an empty client id', () => {
    expect(toUsbPort({}, 4)).toEqual({ portNumber: '5', clientId: '', attachments: [] });
  });

  it('lists every USB device attached to a port, with its four fields', () => {
    const second = { manufacture: 'FTDI', product: 'FT232R', serialNumber: 'FT-4471', usb: '1-1.2' };
    expect(toUsbPort({ portNumber: 1, clientId: 'cl-1001', attachments: [YUBIKEY, second] }, 0).attachments).toEqual([
      YUBIKEY,
      second,
    ]);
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
