/** GET /usb-switches */
export interface UsbSwitchDto {
  id: string;
  name: string;
  ip: string;
  type: string;
  creator: string;
}

/** A field SIMS leaves out is an empty string. */
export interface UsbAttachmentDto {
  product: string;
  manufacture: string;
  serialNumber: string;
  usb: string;
}

/** GET /usb-switches/:id/ports. No attachments = nothing plugged in. */
export interface UsbPortDto {
  /** As SIMS gives it; the port's place in the list (1, 2, …) if SIMS leaves it out. */
  portNumber: string;
  /** Empty if SIMS leaves it out. */
  clientId: string;
  attachments: UsbAttachmentDto[];
}
