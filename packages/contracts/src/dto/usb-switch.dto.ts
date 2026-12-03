/** One USB switch on the USB switches page (GET /usb-switches). */
export interface UsbSwitchDto {
  id: string;
  name: string;
  ip: string;
  type: string;
  creator: string;
}

/** One USB device plugged into a port. A field SIMS leaves out is an empty string. */
export interface UsbAttachmentDto {
  product: string;
  manufacture: string;
  serialNumber: string;
  usb: string;
}

/** One USB port (GET /usb-switches/:id/ports). No attachments = nothing plugged in. */
export interface UsbPortDto {
  /** The port's name or number as SIMS gives it, else its place in the list (1, 2, …). */
  port: string;
  attachments: UsbAttachmentDto[];
}
