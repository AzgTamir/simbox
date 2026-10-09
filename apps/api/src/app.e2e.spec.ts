import { type INestApplication } from '@nestjs/common';
import {
  ApiErrorCode,
  type LoginResponse,
  REQUEST_ID_HEADER,
  type RackViewDto,
  RackFace,
  RuleMessages,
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
  const move = (id: string, body: object) =>
    http().patch(`/api/rack-elevations/${id}`).set('Authorization', auth).send(body);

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
    expect(caps.body.create.rack).toBe(false);
    expect(caps.body.deviceProjectIds).toEqual(expect.arrayContaining([ids.project.atlas, ids.project.borealis]));
    expect(JSON.stringify(caps.body)).not.toMatch(/role|sysadmin/i);
  });

  it('lists the demo rooms', async () => {
    const res = await http().get('/api/rooms').set('Authorization', auth).expect(200);
    expect(res.body.map((r: { name: string }) => r.name)).toEqual(
      expect.arrayContaining(['DC-1', 'Storage B', 'Office 7F']),
    );
  });

  it('shows the rack with hidden items kept hidden', async () => {
    const view = await rackView();
    expect(view.rack.name).toBe('R01');
    expect(elevationOf(view, ids.device.simAtlas03)).toMatchObject({ uPosition: 33, version: 1 });
    const hidden = view.items.find((i) => i.elevation.objectId === ids.device.srvCobalt01)!;
    expect(hidden.item.access).toBe('restricted');
    expect(view.space.every((s) => !('projectId' in s))).toBe(true);
  });

  it('moves an item, then refuses the same stale version', async () => {
    const e = elevationOf(await rackView(), ids.device.simAtlas03);
    const moved = await move(e.id, { rackId: ids.rack.R01, uPosition: 32, face: RackFace.Front, version: 1 }).expect(
      200,
    );
    expect(moved.body).toMatchObject({ uPosition: 32, version: 2 });

    const stale = await move(e.id, { rackId: ids.rack.R01, uPosition: 33, face: RackFace.Front, version: 1 }).expect(
      409,
    );
    expect(stale.body).toMatchObject({ code: ApiErrorCode.VersionConflict, message: SimBoxMessages.versionConflict });
  });

  it('blocks space that is not assigned to your project', async () => {
    const e = elevationOf(await rackView(), ids.device.simAtlas03);
    const res = await move(e.id, {
      rackId: ids.rack.R01,
      uPosition: 20,
      face: RackFace.Front,
      version: e.version,
    }).expect(422);
    expect(res.body).toMatchObject({ code: ApiErrorCode.RuleBlocked, message: RuleMessages.spaceNotAssigned });
  });

  it('keeps connected items in their rack', async () => {
    const e = elevationOf(await rackView(), ids.device.simAtlas01);
    const res = await move(e.id, {
      rackId: ids.rack.R02,
      uPosition: 30,
      face: RackFace.Front,
      version: e.version,
    }).expect(422);
    expect(res.body.message).toMatch(/Connected items can't leave their rack\.$/);
  });

  it("refuses to move what you can't see", async () => {
    const e = elevationOf(await rackView(), ids.device.srvCobalt01);
    const res = await move(e.id, {
      rackId: ids.rack.R01,
      uPosition: 20,
      face: RackFace.Front,
      version: e.version,
    }).expect(422);
    expect(res.body.message).toBe(RuleMessages.notVisible);
  });

  it('opens an item with where it is', async () => {
    const res = await http().get(`/api/items/device/${ids.device.simAtlas03}`).set('Authorization', auth).expect(200);
    expect(res.body.placement).toMatchObject({ placement: 'racked', where: 'Haifa Lab · DC-1 · R01 · U32' });
    expect(res.body.canEdit).toBe(true);
  });

  it('answers 403 for hidden items and 404 for unknown kinds', async () => {
    const hidden = await http()
      .get(`/api/items/device/${ids.device.srvCobalt01}`)
      .set('Authorization', auth)
      .expect(403);
    expect(hidden.body.code).toBe(ApiErrorCode.Restricted);
    await http().get(`/api/items/rack/${ids.device.srvCobalt01}`).set('Authorization', auth).expect(404);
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

  it('puts the demo lab back on test reset', async () => {
    await http().post('/api/test/reset').expect(204);
    expect(elevationOf(await rackView(), ids.device.simAtlas03)).toMatchObject({ uPosition: 33, version: 1 });
  });
});
