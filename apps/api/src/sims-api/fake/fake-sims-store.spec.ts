import { ObjectKind } from '@simbox/contracts';
import { ids } from '../../demo/demo-ids';
import { linkSwitchOf } from './fake-links';
import { createFakeSimsData } from './fake-sims-data';
import { FakeSimsStore } from './fake-sims-store';
import { runAs } from './fake-token';

describe('FakeSimsStore', () => {
  it('reset() brings back the demo lab', async () => {
    const store = new FakeSimsStore();
    store.data.devices.splice(0, 3);
    store.get(ObjectKind.Pdu, ids.pdu.pduR01a).name = 'renamed';
    store.data.access[ids.project.atlas] = [];
    store.reset();
    expect(store.data).toEqual(createFakeSimsData());
  });

  it('currentUser() reads the fake token', () => {
    const store = new FakeSimsStore();
    expect(runAs('itzik.b', () => store.currentUser()).isSysAdmin).toBe(true);
    expect(() => runAs('ghost', () => store.currentUser())).toThrow('Your session ended. Sign in again.');
    expect(() => store.currentUser()).toThrow('Your session ended. Sign in again.');
  });

  it('every demo cable, outlet and console points both ways', () => {
    const data = createFakeSimsData();
    for (const device of data.devices) {
      for (const port of device.ports.filter((x) => x.switchPort)) {
        const ref = port.switchPort!;
        const swPort = linkSwitchOf(data, ref.switchKind, ref.switchId)?.ports[ref.portNumber - 1];
        expect(swPort?.link).toEqual({ deviceId: device.id, devicePortNumber: port.portNumber });
      }
      for (const o of device.outlets) {
        expect(data.pdus.find((x) => x.id === o.pduId)?.outlets[o.outletNumber - 1].deviceId).toBe(device.id);
      }
    }
    const switchLinks = [...data.officeSwitches, ...data.dcSwitches].flatMap((s) => s.ports.filter((x) => x.link));
    const deviceLinks = data.devices.flatMap((x) => x.ports.filter((y) => y.switchPort));
    expect(switchLinks).toHaveLength(deviceLinks.length);
    expect(data.serialSwitches[0].ports[1].link).toEqual({ deviceId: ids.device.simAtlas01, devicePortNumber: null });
  });

  it('builds switch ports the way the hardware has them', () => {
    const data = createFakeSimsData();
    const office = data.officeSwitches[0].ports.map((x) => x.type);
    expect(office.filter((t) => t === 'rj45')).toHaveLength(24);
    expect(office.slice(24)).toEqual(['sfp', 'sfp']);
    expect(data.serialSwitches[0].ports.every((x) => x.type === 'serial' && x.speed === 115200)).toBe(true);
  });
});
