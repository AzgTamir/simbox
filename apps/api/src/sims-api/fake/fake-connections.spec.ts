import { ObjectKind, type PortLink } from '@simbox/contracts';
import { type ApiException } from '../../common/api-exception';
import { ids } from '../../demo/demo-ids';
import { FakeConnectionsApi } from './apis/fake-connections.api';
import { FakeOfficeSwitchesApi } from './apis/fake-office-switches.api';
import { FakeSimsStore } from './fake-sims-store';
import { runAs } from './fake-token';

const refusal = async (p: Promise<unknown>) =>
  p.then(
    () => Promise.reject(new Error('expected a refusal')),
    (e: ApiException) => e,
  );

describe('fake SIMS cables', () => {
  const store = new FakeSimsStore();
  const connections = new FakeConnectionsApi(store);
  const officeSwitches = new FakeOfficeSwitchesApi(store);
  const link: PortLink = {
    deviceId: ids.device.simAtlas05,
    devicePortNumber: 1,
    switchKind: ObjectKind.DcSwitch,
    switchId: ids.dcSwitch.dcSwR01,
    switchPortNumber: 10,
    networkId: ids.network.simData,
  };
  const devicePort = () => store.get(ObjectKind.Device, link.deviceId).ports[0];
  const switchPort = (n = 10) => store.get(ObjectKind.DcSwitch, link.switchId).ports[n - 1];
  beforeEach(() => store.reset());

  it('connect sets both ends and the port network', async () => {
    await runAs('noa.s', () => connections.connect(link));
    expect(devicePort()).toMatchObject({
      networkId: ids.network.simData,
      creator: 'noa.s',
      switchPort: { switchKind: ObjectKind.DcSwitch, switchId: link.switchId, portNumber: 10 },
    });
    expect(devicePort().connectedTime).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(switchPort().link).toEqual({ deviceId: link.deviceId, devicePortNumber: 1 });
  });

  it('disconnect clears both ends and keeps the network', async () => {
    await runAs('noa.s', () => connections.connect(link));
    await runAs('noa.s', () => connections.disconnect(link));
    expect(devicePort()).toMatchObject({
      switchPort: null,
      creator: null,
      connectedTime: null,
      networkId: ids.network.simData,
    });
    expect(switchPort().link).toBeNull();
  });

  it('refuses a switch port that is already in use', async () => {
    const e = await refusal(runAs('noa.s', () => connections.connect({ ...link, switchPortNumber: 3 })));
    expect([e.getStatus(), e.code]).toEqual([409, 'PORT_IN_USE']);
    expect(switchPort(3).link?.deviceId).toBe(ids.device.simAtlas01);
  });

  it('refuses to unplug a cable that is not there', async () => {
    const e = await refusal(runAs('noa.s', () => connections.disconnect(link)));
    expect([e.getStatus(), e.code]).toEqual([409, 'NOT_CONNECTED']);
  });

  it('disconnectAll on an office switch frees both ends of every port', async () => {
    await runAs('noa.s', () => officeSwitches.disconnectAll(ids.officeSwitch.mk3f01));
    const sw = store.get(ObjectKind.OfficeSwitch, ids.officeSwitch.mk3f01);
    expect(sw.ports.every((x) => x.link === null)).toBe(true);
    expect(store.get(ObjectKind.Device, ids.device.laptopSim01).ports[0].switchPort).toBeNull();
  });

  it('moveToRoom withDevices keeps cables; disconnectFirst drops them', async () => {
    const { mk3f01, mk7f01 } = ids.officeSwitch;
    await runAs('noa.s', () => officeSwitches.moveToRoom(mk3f01, ids.room.office7F, 'withDevices'));
    expect(store.get(ObjectKind.Device, ids.device.ws14).ports[0].switchPort?.switchId).toBe(mk3f01);
    await runAs('noa.s', () => officeSwitches.moveToRoom(mk7f01, ids.room.office3F, 'disconnectFirst'));
    expect(store.get(ObjectKind.OfficeSwitch, mk7f01).roomId).toBe(ids.room.office3F);
    expect(store.get(ObjectKind.Device, ids.device.simAtlas11).ports[0].switchPort).toBeNull();
  });
});
