import { type INestApplication } from '@nestjs/common';
import {
  ApiErrorCode,
  type LoginResponse,
  REQUEST_ID_HEADER,
  type RackViewDto,
  SimBoxMessages,
} from '@simbox/contracts';
import request from 'supertest';
import { ids } from './demo/demo-ids';
import { createTestApp } from './testing/test-app';

describe('SimBox API (fake SIMS, SQLite in memory)', () => {
  let app: INestApplication;
  let auth: string;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  const rackView = async (): Promise<RackViewDto> => {
    const res = await http().get(`/api/racks/${ids.rack.R01}/view`).set('Authorization', auth).expect(200);
    return res.body as RackViewDto;
  };
  const elevationOf = (view: RackViewDto, objectId: string) =>
    view.items.find((i) => i.elevation.objectId === objectId)!.elevation;

  it('signs in through SIMS', async () => {
    const res = await http().post('/api/auth/login').send({ userName: 'noa.s', password: 'any' }).expect(200);
    const body = res.body as LoginResponse;
    expect(body.token).toBeTruthy();
    auth = `Bearer ${body.token}`;
  });

  it('refuses a wrong sign-in with plain words', async () => {
    const res = await http().post('/api/auth/login').send({ userName: 'nobody', password: 'x' }).expect(401);
    expect(res.body).toMatchObject({
      status: 401,
      code: ApiErrorCode.BadCredentials,
      message: SimBoxMessages.badCredentials,
    });
    expect(res.headers[REQUEST_ID_HEADER.toLowerCase()]).toBe(res.body.requestId);
  });

  it('needs a token everywhere else', async () => {
    const res = await http().get('/api/rooms').expect(401);
    expect(res.body).toMatchObject({ code: ApiErrorCode.Unauthorized, message: SimBoxMessages.sessionEnded });
  });

  it('answers 400 with the field when a body is wrong', async () => {
    const res = await http().post('/api/auth/login').send({ userName: '', password: 'x' }).expect(400);
    expect(res.body.code).toBe(ApiErrorCode.Validation);
    expect(res.body.fields).toEqual([{ field: 'userName', message: 'Enter your username.' }]);
  });

  it('returns names only for /me and no roles anywhere in capabilities', async () => {
    const me = await http().get('/api/me').set('Authorization', auth).expect(200);
    expect(Object.keys(me.body).sort()).toEqual(['displayName', 'userName']);
    const caps = await http().get('/api/capabilities').set('Authorization', auth).expect(200);
    expect(Object.keys(caps.body).sort()).toEqual(['accessProjectIds', 'labSetup']);
    expect(caps.body.labSetup).toBe(false);
    expect(caps.body.accessProjectIds).toEqual([ids.project.borealis]);
    expect(JSON.stringify(caps.body)).not.toMatch(/role|sysadmin/i);
  });

  it('lists the demo rooms', async () => {
    const res = await http().get('/api/rooms').set('Authorization', auth).expect(200);
    expect(res.body.map((r: { name: string }) => r.name)).toEqual(
      expect.arrayContaining(['DC-1', 'Storage B', 'DC-North']),
    );
    expect(res.body.some((r: { roomType: string }) => r.roomType === 'office')).toBe(false);
  });

  it('shows the rack with hidden items kept hidden', async () => {
    const view = await rackView();
    expect(view.rack.name).toBe('R01');
    expect(elevationOf(view, ids.device.simAtlas03)).toMatchObject({ uPosition: 33 });
    const hidden = view.items.find((i) => i.elevation.objectId === ids.device.srvCobalt01)!;
    expect(hidden.item.access).toBe('restricted');
    expect(view.space.every((s) => !('projectId' in s))).toBe(true);
  });

  it('opens an item with where it is', async () => {
    const res = await http().get(`/api/items/device/${ids.device.simAtlas03}`).set('Authorization', auth).expect(200);
    expect(res.body.placement).toMatchObject({ placement: 'racked', where: 'Haifa Lab · DC-1 · R01 · U33' });
    expect(res.body).not.toHaveProperty('canEdit');
  });

  it('answers 403 for hidden items and 404 for unknown kinds', async () => {
    const hidden = await http()
      .get(`/api/items/device/${ids.device.srvCobalt01}`)
      .set('Authorization', auth)
      .expect(403);
    expect(hidden.body.code).toBe(ApiErrorCode.Restricted);
    await http().get(`/api/items/rack/${ids.device.srvCobalt01}`).set('Authorization', auth).expect(404);
  });

  it('has no routes that change anything', async () => {
    const e = elevationOf(await rackView(), ids.device.simAtlas03);
    await http().patch(`/api/rack-elevations/${e.id}`).set('Authorization', auth).send({}).expect(404);
    await http().post('/api/rooms').set('Authorization', auth).send({ name: 'X' }).expect(404);
    await http().post('/api/racks').set('Authorization', auth).send({ name: 'X' }).expect(404);
    await http().patch(`/api/items/device/${ids.device.simAtlas03}`).set('Authorization', auth).send({}).expect(404);
    await http().delete(`/api/rooms/${ids.room.dc1}`).set('Authorization', auth).expect(404);
  });

  it('builds the dashboard, the search and the room view', async () => {
    const dashboard = await http().get('/api/dashboard').set('Authorization', auth).expect(200);
    expect(dashboard.body.widgets.map((w: { key: string }) => w.key)).toEqual([
      'devices',
      'rackSpace',
      'freePorts',
      'freeOutlets',
      'unconnected',
      'networks',
      'recentlyClaimed',
    ]);
    const search = await http()
      .get('/api/search')
      .query({ q: 'sim-atlas', placement: 'racked' })
      .set('Authorization', auth)
      .expect(200);
    expect(search.body.rows.length).toBeGreaterThan(0);
    expect(search.body.rows.every((r: { placement: string }) => r.placement === 'racked')).toBe(true);
    const room = await http().get(`/api/rooms/${ids.room.dc1}/view`).set('Authorization', auth).expect(200);
    expect(room.body.racks.map((r: RackViewDto) => r.rack.name)).toEqual(['R01', 'R02']);
  });

  it('answers test reset', async () => {
    await http().post('/api/test/reset').expect(204);
    expect(elevationOf(await rackView(), ids.device.simAtlas03)).toMatchObject({ uPosition: 33 });
  });
});
