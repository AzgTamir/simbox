import { type INestApplication } from '@nestjs/common';
import { ObjectKind, PUBLIC_KINDS } from '@simbox/contracts';
import request from 'supertest';
import { ids } from './demo/demo-ids';
import { createFakeSimsData } from './sims-api/fake';
import { bearer, createTestApp } from './testing/test-app';

/**
 * DC switches, serial switches and PDUs are public: everyone sees them in full, whatever their permissions.
 * guest.v belongs to no project at all. The devices plugged into that infrastructure stay hidden from them.
 */
const GUEST = 'guest.v';
const data = createFakeSimsData();
/** Devices in a project are hidden from someone in no project; devices in no project are visible to all. */
const projectDevices = data.devices.filter((d) => d.projectId !== null);
const projectDeviceIds = new Set(projectDevices.map((d) => d.id));

describe('SimBox API: public infrastructure', () => {
  let app: INestApplication;
  const get = (url: string) => request(app.getHttpServer()).get(url).set('Authorization', bearer(GUEST));

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    [ObjectKind.DcSwitch, ids.dcSwitch.dcSwR01, 'dc-sw-r01'],
    [ObjectKind.SerialSwitch, ids.serialSwitch.serR01, 'ser-r01'],
    [ObjectKind.Pdu, ids.pdu.pduR01a, 'pdu-r01-a'],
  ])('shows a %s in full to someone with no permissions', async (kind, id, name) => {
    const res = await get(`/api/items/${kind}/${id}`).expect(200);
    expect(res.body.item).toMatchObject({ id, kind, name });
    expect(res.body.placement.placement).toBe('racked');
  });

  it('keeps the devices plugged into public infrastructure hidden', async () => {
    const res = await get(`/api/items/${ObjectKind.DcSwitch}/${ids.dcSwitch.dcSwR01}`).expect(200);
    const related = Object.values(res.body.related) as { access: string; data: { id: string } }[];
    const devices = related.filter((r) => projectDeviceIds.has(r.data.id));
    expect(devices.length).toBeGreaterThan(0);
    expect(devices.every((r) => r.access === 'restricted')).toBe(true);
    const text = JSON.stringify(res.body);
    for (const d of projectDevices) expect(text).not.toContain(d.name);
  });

  it('shows infrastructure in the rack view by name, and devices as restricted', async () => {
    const res = await get(`/api/racks/${ids.rack.R01}/view`).expect(200);
    const items = res.body.items as { item: { access: string; data: { id: string; kind: string } } }[];
    const infra = items.filter((i) => (PUBLIC_KINDS as readonly string[]).includes(i.item.data.kind));
    expect(infra.length).toBeGreaterThan(0);
    expect(infra.every((i) => i.item.access === 'full')).toBe(true);
    const devices = items.filter((i) => projectDeviceIds.has(i.item.data.id));
    expect(devices.length).toBeGreaterThan(0);
    expect(devices.every((i) => i.item.access === 'restricted')).toBe(true);
  });

  it('has no route to change infrastructure', async () => {
    await request(app.getHttpServer())
      .patch(`/api/items/${ObjectKind.Pdu}/${ids.pdu.pduR01a}`)
      .set('Authorization', bearer(GUEST))
      .send({ name: 'renamed' })
      .expect(404);
  });
});
