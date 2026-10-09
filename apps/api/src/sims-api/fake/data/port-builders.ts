import { type DevicePort, PortType, type PduOutlet, type SwitchPort } from '@simbox/contracts';

/** Every port and outlet exists from creation, numbered 1…N. */

export const SERIAL_SPEED = 115200;

/** Office switches: RJ45, then SFP uplinks past port 24. */
export const officePortType = (portNumber: number): PortType => (portNumber > 24 ? PortType.Sfp : PortType.Rj45);

export const switchPorts = (
  count: number,
  typeOf: (portNumber: number) => PortType,
  speed: number | null = null,
): SwitchPort[] =>
  Array.from({ length: count }, (_, i) => ({ portNumber: i + 1, type: typeOf(i + 1), link: null, speed }));

export const emptyOutlets = (count: number): PduOutlet[] =>
  Array.from({ length: count }, (_, i) => ({ outletNumber: i + 1, deviceId: null }));

export const newDevicePorts = (count: number): DevicePort[] =>
  Array.from({ length: count }, (_, i) => ({
    portNumber: i + 1,
    name: `eth${i}`,
    networkId: null,
    macAnnotation: null,
    creator: null,
    connectedTime: null,
    switchPort: null,
  }));
