import { simboxDemoData } from '../../demo/simbox-demo-data';
import { createFakeSimsData } from './fake-sims-data';
import { FakeSimsStore } from './fake-sims-store';

/** SimBox's demo tables and the fake SIMS must describe the same lab. */
describe('demo lab: SimBox tables vs fake SIMS', () => {
  const store = new FakeSimsStore();
  const data = createFakeSimsData();

  it('every rack position points at an item the fake SIMS has', () => {
    for (const e of simboxDemoData.elevations) expect(store.find(e.objectKind, e.objectId)?.id).toBe(e.objectId);
  });

  it('every rack position is as tall as its item’s hardware model', () => {
    for (const e of simboxDemoData.elevations) {
      const modelId = store.find(e.objectKind, e.objectId)?.hardwareModelId;
      expect(simboxDemoData.hardwareModels.find((m) => m.id === modelId)?.uHeight).toBe(e.uHeight);
    }
  });

  it('rooms sit on fake SIMS sites; office switches sit in SimBox rooms', () => {
    const siteIds = data.sites.map((s) => s.id);
    const roomIds = simboxDemoData.rooms.map((r) => r.id);
    expect(simboxDemoData.rooms.every((r) => siteIds.includes(r.siteId))).toBe(true);
    expect(data.officeSwitches.every((s) => s.roomId && roomIds.includes(s.roomId))).toBe(true);
  });

  it('rack space belongs to fake SIMS projects', () => {
    const projectIds = data.projects.map((p) => p.id);
    expect(simboxDemoData.rackSpace.every((s) => projectIds.includes(s.projectId))).toBe(true);
  });
});
