import { type INestApplication } from '@nestjs/common';
import { ApiErrorCode, type DeviceItem, ObjectKind } from '@simbox/contracts';
import request from 'supertest';
import { ids } from './demo/demo-ids';
import { createFakeSimsData } from './sims-api/fake';
import { bearer, createTestApp } from './testing/test-app';

/**
 * Restricted items never leak their name, ports or project.
 * dana.r only views Atlas, so every Borealis and Cobalt device is hidden from them. The test reads every
 * screen's API as dana.r and looks for anything that gives a hidden device away.
 */
const VIEWER = 'dana.r';
const RESTRICTED_KEYS = ['centers', 'id', 'kind', 'owner', 'tags'];

const hiddenDevices: DeviceItem[] = createFakeSimsData().devices.filter(
  (d) => d.projectId !== null && d.projectId !== ids.project.atlas,
);

/** Words that would give a hidden device away: its name and the MAC annotations of its ports. */
const giveaways = hiddenDevices.flatMap((d) => [
  d.name,
  ...d.ports.map((p) => p.macAnnotation).filter((m): m is string => !!m),
]);

type Json = unknown;

/** Every `{ access: 'restricted', data }` in a response must carry only the restricted fields. */
function restrictedShapes(body: Json, found: Record<string, unknown>[] = []): Record<string, unknown>[] {
  if (Array.isArray(body)) body.forEach((b) => restrictedShapes(b, found));
  else if (body && typeof body === 'object') {
    const obj = body as Record<string, unknown>;
    if (obj.access === 'restricted') found.push(obj.data as Record<string, unknown>);
    Object.values(obj).forEach((v) => restrictedShapes(v, found));
  }
  return found;
}

/** Hidden devices' ids next to a projectId would give their project away. */
function projectLeaks(body: Json, hiddenIds: Set<string>, found: string[] = []): string[] {
  if (Array.isArray(body)) body.forEach((b) => projectLeaks(b, hiddenIds, found));
  else if (body && typeof body === 'object') {
    const obj = body as Record<string, unknown>;
    if (typeof obj.id === 'string' && hiddenIds.has(obj.id) && 'projectId' in obj) found.push(obj.id);
    Object.values(obj).forEach((v) => projectLeaks(v, hiddenIds, found));
  }
  return found;
}

describe('restricted items never leak', () => {
  let app: INestApplication;
  const get = (url: string) => request(app.getHttpServer()).get(url).set('Authorization', bearer(VIEWER));
  const hiddenIds = new Set(hiddenDevices.map((d) => d.id));

  const expectNoLeak = (url: string, body: Json) => {
    const text = JSON.stringify(body);
    for (const word of giveaways)
      expect({ url, leaked: text.includes(word) ? word : null }).toEqual({ url, leaked: null });
    for (const data of restrictedShapes(body)) expect(Object.keys(data).sort()).toEqual(RESTRICTED_KEYS);
    expect({ url, projectOf: projectLeaks(body, hiddenIds) }).toEqual({ url, projectOf: [] });
  };

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('has hidden devices in the demo lab to look for', () => {
    expect(hiddenDevices.length).toBeGreaterThan(3);
  });

  it('would catch a leak: someone who may see them gets their names', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/search')
      .set('Authorization', bearer('itzik.b'))
      .expect(200);
    const text = JSON.stringify(res.body);
    expect(hiddenDevices.filter((d) => text.includes(d.name))).toHaveLength(hiddenDevices.length);
  });

  it('keeps them out of every list, view and search', async () => {
    const rooms = (await get('/api/rooms').expect(200)).body as { id: string }[];
    const racks = (await get('/api/racks').expect(200)).body as { id: string }[];
    const urls = [
      '/api/rooms',
      '/api/racks',
      ...rooms.map((r) => `/api/rooms/${r.id}/view`),
      ...racks.map((r) => `/api/racks/${r.id}/view`),
      '/api/search',
      '/api/search?q=srv',
      '/api/search?q=bor',
      '/api/search?q=cobalt',
      `/api/search?project=${ids.project.borealis}`,
      `/api/search?kind=${ObjectKind.Device}&placement=racked`,
      '/api/devices/floating',
      '/api/office-switches',
      '/api/dashboard',
      '/api/hardware-models',
      '/api/reference',
    ];
    for (const url of urls) {
      const res = await get(url).expect(200);
      expectNoLeak(url, res.body);
    }
    expect(rooms.length).toBeGreaterThan(0);
  });

  it('shows something is there in racks, without saying what', async () => {
    const view = (await get(`/api/racks/${ids.rack.R01}/view`).expect(200)).body as {
      items: { item: { access: string } }[];
    };
    const views = await Promise.all(
      ((await get('/api/racks').expect(200)).body as { id: string }[]).map(
        async (r) => (await get(`/api/racks/${r.id}/view`)).body,
      ),
    );
    expect(restrictedShapes(views).length).toBeGreaterThan(0);
    expect(view.items.length).toBeGreaterThan(0);
  });

  it('refuses their details and keeps the refusal plain', async () => {
    for (const device of hiddenDevices) {
      const res = await get(`/api/items/${ObjectKind.Device}/${device.id}`).expect(403);
      expect(res.body.code).toBe(ApiErrorCode.Restricted);
      expectNoLeak(`/api/items/device/${device.id}`, res.body);
    }
  });

  it("keeps them out of the switches' and PDUs' port maps", async () => {
    const data = createFakeSimsData();
    const infra: [ObjectKind, { id: string }[]][] = [
      [ObjectKind.OfficeSwitch, data.officeSwitches],
      [ObjectKind.DcSwitch, data.dcSwitches],
      [ObjectKind.SerialSwitch, data.serialSwitches],
      [ObjectKind.Pdu, data.pdus],
    ];
    for (const [kind, items] of infra) {
      for (const item of items) {
        const url = `/api/items/${kind}/${item.id}`;
        const res = await get(url);
        expect([200, 403]).toContain(res.status);
        expectNoLeak(url, res.body);
      }
    }
  });
});
