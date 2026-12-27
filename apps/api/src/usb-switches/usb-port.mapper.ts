import { type UsbAttachment, type UsbAttachmentDto, type UsbPortDto, type UsbPortItem } from '@simbox/contracts';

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
 * One USB port for the page: its `portNumber`, `clientId` and attached USB devices. `index` is the port's place in
 * SIMS's list (0-based), used only if SIMS leaves `portNumber` out. Only a port with `attachments` has anything
 * plugged in; an empty or missing list means a free port.
 */
export function toUsbPort(p: Partial<UsbPortItem>, index: number): UsbPortDto {
  const attachments = Array.isArray(p.attachments) ? p.attachments : [];
  return {
    portNumber: text(p.portNumber) || String(index + 1),
    clientId: text(p.clientId),
    attachments: attachments.map(toUsbAttachment),
  };
}
