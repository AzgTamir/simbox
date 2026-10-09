import { type INestApplication } from '@nestjs/common';
import { ApiErrorCode, ObjectKind, RackFace, RoomType, RuleMessages, SimBoxMessages } from '@simbox/contracts';
import request from 'supertest';
import { ids } from './demo/demo-ids';
import { bearer, createTestApp } from './testing/test-app';

describe('SimBox API: lab setup, creation and connections', () => {
  let app: INestApplication;
  const as = (userName: string) => {
    const auth = bearer(userName);
    const http = () => request(app.getHttpServer());
    return {
      get: (url: string) => http().get(url).set('Authorization', auth),
      post: (url: string, body: object = {}) => http().post(url).set('Authorization', auth).send(body),
      patch: (url: string, body: object) => http().patch(url).set('Authorization', auth).send(body),
      delete: (url: string) => http().delete(url).set('Authorization', auth),
    };
  };
  const lab = () => as('itzik.b');
  const dev = () => as('noa.s');
  const viewer = () => as('dana.r');

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lets lab setup create a room, a rack and rack space', async () => {
    const room = await lab()
      .post('/api/rooms', { name: 'DC-2', siteId: ids.site.haifaLab, roomType: RoomType.Dc })
      .expect(201);
    const rack = await lab().post('/api/racks', { name: 'R09', roomId: room.body.id }).expect(201);
    expect(rack.body).toMatchObject({ uHeight: 42, itemCount: 0 });

    const space = { rackId: rack.body.id, startU: 10, height: 5, projectId: ids.project.atlas };
    await lab().post('/api/rack-space', space).expect(201);
    const overlap = await lab()
      .post('/api/rack-space', { ...space, startU: 14 })
      .expect(409);
    expect(overlap.body).toMatchObject({ code: ApiErrorCode.SpaceOverlaps, message: SimBoxMessages.spaceOverlaps });
    const tooHigh = await lab()
      .post('/api/rack-space', { ...space, startU: 40 })
      .expect(400);
    expect(tooHigh.body.fields[0].field).toBe('height');

    const shrink = await lab().patch(`/api/racks/${rack.body.id}`, { uHeight: 12 }).expect(422);
    expect(shrink.body.message).toBe(SimBoxMessages.rackTooShort(14));
  });

  it('refuses lab setup to others without naming who could do it', async () => {
    const res = await dev()
      .post('/api/rooms', { name: 'DC-3', siteId: ids.site.haifaLab, roomType: RoomType.Dc })
      .expect(403);
    expect(res.body).toMatchObject({ code: ApiErrorCode.Forbidden, message: SimBoxMessages.notAllowed });
    await dev().get('/api/rack-space').expect(403);
    const office = await dev()
      .post('/api/rooms', { name: 'Office 9F', siteId: ids.site.haifaLab, roomType: RoomType.Office })
      .expect(201);
    const rack = await lab().post('/api/racks', { name: 'R10', roomId: office.body.id }).expect(422);
    expect(rack.body.message).toBe(SimBoxMessages.wrongRoomType);
  });

  it('only deletes empty rooms and unused models', async () => {
    const room = await lab().delete(`/api/rooms/${ids.room.dc1}`).expect(409);
    expect(room.body).toMatchObject({ code: ApiErrorCode.NotEmpty, message: SimBoxMessages.roomNotEmpty });
    const model = await lab().delete(`/api/hardware-models/${ids.model.dellR650}`).expect(409);
    expect(model.body.code).toBe(ApiErrorCode.InUse);
  });

  it('lists hardware models with how many items use them', async () => {
    const res = await viewer().get('/api/hardware-models').expect(200);
    const r650 = res.body.find((m: { id: string }) => m.id === ids.model.dellR650);
    expect(r650.inUse).toBeGreaterThan(0);
  });

  it('creates a PDU straight onto the side strip', async () => {
    const created = await lab()
      .post(`/api/infrastructure/${ObjectKind.Pdu}`, {
        name: 'pdu-R09',
        description: '',
        hardwareModelId: ids.model.apcAp8941,
        placement: { rackId: ids.rack.R02, uPosition: null, face: RackFace.Side },
      })
      .expect(201);
    expect(created.body.placement).toMatchObject({ placement: 'racked', where: 'Haifa Lab · DC-1 · R02 · 0U side' });
    expect(created.body.item.outlets).toHaveLength(24);
  });

  it('checks the placement before SIMS creates anything', async () => {
    const res = await lab()
      .post(`/api/infrastructure/${ObjectKind.DcSwitch}`, {
        name: 'sw-clash',
        description: '',
        hardwareModelId: ids.model.lannerNca5710,
        placement: { rackId: ids.rack.R01, uPosition: 33, face: RackFace.Front },
      })
      .expect(422);
    expect(res.body.message).toBe(RuleMessages.taken(33, 'sim-atlas-03'));
    await lab()
      .post('/api/infrastructure/officeSwitch', { name: 'x', description: '', hardwareModelId: null, placement: null })
      .expect(404);
  });

  it('lists floating devices and offers them office switches only', async () => {
    const floating = await dev().get('/api/devices/floating').expect(200);
    const atlas05 = floating.body.find((d: { id: string }) => d.id === ids.device.simAtlas05);
    expect(atlas05).toMatchObject({ canEdit: true });

    const options = await dev().get(`/api/devices/${ids.device.simAtlas05}/connect-options?port=1`).expect(200);
    expect(options.body.note).toMatch(/only connect to an office switch/);
    expect(options.body.switches.every((s: { kind: string }) => s.kind === ObjectKind.OfficeSwitch)).toBe(true);
  });

  it('keeps viewers to looking', async () => {
    const res = await viewer().patch(`/api/items/device/${ids.device.simAtlas03}`, { name: 'renamed' }).expect(403);
    expect(res.body.message).toBe(RuleMessages.cantChangeDevice);
    await viewer().get(`/api/projects/${ids.project.atlas}/permissions`).expect(403);
  });

  it('bulk edits only the devices you may change', async () => {
    const res = await dev()
      .patch('/api/devices/bulk', {
        ids: [ids.device.simAtlas03, ids.device.srvCobalt01],
        patch: { description: 'bulk' },
      })
      .expect(200);
    expect(res.body.updated).toEqual([ids.device.simAtlas03]);
    expect(res.body.failed).toEqual([{ id: ids.device.srvCobalt01, message: SimBoxMessages.restricted }]);
  });
});
