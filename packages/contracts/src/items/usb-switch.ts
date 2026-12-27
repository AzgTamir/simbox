/** SIMS `GET /switches/usb`. Not one of SimBox's item kinds: it is only listed, with its ports. */
export interface UsbSwitchItem {
  id: string;
  name: string;
  ip: string;
  type: string;
  creator: string;
}

export interface UsbAttachment {
  manufacture: string;
  product: string;
  serialNumber: string;
  /** Where the device sits on the USB bus. */
  usb: string;
}

/** SIMS `GET /switches/usb/{usbSwitchId}/ports`. Only a port with `attachments` has something plugged in. */
export interface UsbPortItem {
  portNumber: number | string;
  clientId: string;
  attachments?: UsbAttachment[];
}
