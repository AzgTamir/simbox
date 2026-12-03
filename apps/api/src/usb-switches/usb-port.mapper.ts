import { type UsbAttachment, type UsbAttachmentDto, type UsbPortDto, type UsbPortItem } from '@simbox/contracts';

/** Fields SIMS may use to name a port, in the order SimBox tries them. */
const PORT_NAME_FIELDS = ['name', 'portName', 'portNumber', 'number', 'port', 'label', 'id'];

const text = (v: unknown): string => (typeof v === 'string' || typeof v === 'number' ? String(v) : '');

/** One attached USB device, with exactly the four fields SIMS sends. A missing field is an empty string. */
export function toUsbAttachment(a: Partial<UsbAttachment>): UsbAttachmentDto {
  return {
    product: text(a.product),
    manufacture: text(a.manufacture),
    serialNumber: text(a.serialNumber),
    usb: text(a.usb),
  };
}

/**
 * One USB port for the page. `index` is the port's place in SIMS's list (0-based), the name of last resort.
 * Only a port with `attachments` has anything plugged in; an empty or missing list means a free port.
 */
export function toUsbPort(p: UsbPortItem, index: number): UsbPortDto {
  const name = PORT_NAME_FIELDS.map((f) => text(p[f])).find((v) => v !== '');
  const attachments = Array.isArray(p.attachments) ? p.attachments : [];
  return { port: name ?? String(index + 1), attachments: attachments.map(toUsbAttachment) };
}
