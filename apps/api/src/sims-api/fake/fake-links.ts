import { type DcSwitchItem, ObjectKind, type OfficeSwitchItem } from '@simbox/contracts';
import { type FakeSimsData } from './fake-sims-data';

/** Switches a device port can be cabled to. */
export type LinkSwitch = OfficeSwitchItem | DcSwitchItem;

/** Cables, kept the same on both ends: the device port and the switch port always point at each other. */
export const linkSwitchOf = (data: FakeSimsData, kind: LinkSwitch['kind'], id: string): LinkSwitch | undefined =>
  kind === ObjectKind.OfficeSwitch
    ? data.officeSwitches.find((s) => s.id === id)
    : data.dcSwitches.find((s) => s.id === id);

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
