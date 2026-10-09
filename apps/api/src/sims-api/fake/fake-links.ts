import {
  type DcSwitchItem,
  type DeviceItem,
  type DevicePort,
  ObjectKind,
  type OfficeSwitchItem,
  type SwitchPort,
} from '@simbox/contracts';
import { type FakeSimsData } from './fake-sims-data';

/** Switches a device port can be cabled to. */
export type LinkSwitch = OfficeSwitchItem | DcSwitchItem;

/** Cables, kept the same on both ends: the device port and the switch port always point at each other. */

export const linkSwitchOf = (data: FakeSimsData, kind: LinkSwitch['kind'], id: string): LinkSwitch | undefined =>
  kind === ObjectKind.OfficeSwitch
    ? data.officeSwitches.find((s) => s.id === id)
    : data.dcSwitches.find((s) => s.id === id);

export function plug(device: DeviceItem, port: DevicePort, sw: LinkSwitch, swPort: SwitchPort, by: string, on: string) {
  port.switchPort = { switchKind: sw.kind, switchId: sw.id, portNumber: swPort.portNumber };
  port.creator = by;
  port.connectedTime = on;
  swPort.link = { deviceId: device.id, devicePortNumber: port.portNumber };
}

/** Unplugs a device port; the network it was on stays. */
export function unplugDevicePort(data: FakeSimsData, port: DevicePort) {
  const ref = port.switchPort;
  if (ref) {
    const swPort = linkSwitchOf(data, ref.switchKind, ref.switchId)?.ports.find((p) => p.portNumber === ref.portNumber);
    if (swPort) swPort.link = null;
  }
  Object.assign(port, { switchPort: null, creator: null, connectedTime: null });
}

/** Unplugs every port of a switch, on both ends. */
export function unplugSwitch(data: FakeSimsData, sw: LinkSwitch) {
  for (const swPort of sw.ports) {
    const link = swPort.link;
    const port =
      link &&
      data.devices.find((d) => d.id === link.deviceId)?.ports.find((p) => p.portNumber === link.devicePortNumber);
    if (port) unplugDevicePort(data, port);
    swPort.link = null;
  }
}

/** The demo lab is written from the device side; this fills in the switch ports, outlets and console ports. */
export function mirrorLinks(data: FakeSimsData) {
  for (const device of data.devices) {
    for (const port of device.ports) {
      const ref = port.switchPort;
      const swPort =
        ref && linkSwitchOf(data, ref.switchKind, ref.switchId)?.ports.find((p) => p.portNumber === ref.portNumber);
      if (swPort) swPort.link = { deviceId: device.id, devicePortNumber: port.portNumber };
    }
    for (const outlet of device.outlets) {
      const pduOutlet = data.pdus
        .find((p) => p.id === outlet.pduId)
        ?.outlets.find((o) => o.outletNumber === outlet.outletNumber);
      if (pduOutlet) pduOutlet.deviceId = device.id;
    }
    const serial = device.serial;
    const consolePort =
      serial &&
      data.serialSwitches
        .find((s) => s.id === serial.serialSwitchId)
        ?.ports.find((p) => p.portNumber === serial.portNumber);
    if (serial && consolePort)
      Object.assign(consolePort, { link: { deviceId: device.id, devicePortNumber: null }, speed: serial.speed });
  }
}
