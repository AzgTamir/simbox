/**
 * SIMS USB switch, as `GET /switches/usb` returns it. Not one of SimBox's item kinds: it never goes in a rack and
 * has no drawer. SimBox only lists it, with its USB ports.
 */
export interface UsbSwitchItem {
  id: string;
  name: string;
  ip: string;
  type: string;
  /** Who created it in SIMS. */
  creator: string;
}

/** One USB device plugged into a USB port, as SIMS sends it in a port's `attachments`. */
export interface UsbAttachment {
  manufacture: string;
  product: string;
  serialNumber: string;
  /** Where the device sits on the USB bus, as SIMS names it. */
  usb: string;
}

/**
 * One USB port, as `GET /switches/usb/{usbSwitchId}/ports` returns it. SIMS sends the port's own fields as they are;
 * SimBox reads a port name or number from them (else uses the port's place in the list). Only a port that has `attachments` has something plugged in, and
 * then it lists every USB device on it.
 */
export interface UsbPortItem {
  [field: string]: unknown;
  attachments?: UsbAttachment[];
}
