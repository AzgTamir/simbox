import { FakeDevicesApi } from './apis/fake-devices.api';
import { FakeSimsStore } from './fake-sims-store';
import { runAs } from './fake-token';

describe('fake SIMS devices', () => {
  const store = new FakeSimsStore();
  const devices = new FakeDevicesApi(store);
  beforeEach(() => store.reset());

  it('lists visible devices that are not on an office switch', async () => {
    const names = (await runAs('noa.s', () => devices.listNotOnOfficeSwitch())).map((x) => x.name);
    expect(names).toContain('sim-atlas-05');
    expect(names).not.toContain('laptop-sim-01');
    expect(names).not.toContain('qa-rig-03');
  });
});
