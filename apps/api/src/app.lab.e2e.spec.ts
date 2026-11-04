import { type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { ids } from './demo/demo-ids';
import { bearer, createTestApp } from './testing/test-app';

describe('SimBox API: hardware models, office switches and floating devices (read only)', () => {
  let app: INestApplication;
  const as = (userName: string) => {
    const auth = bearer(userName);
    return { get: (url: string) => request(app.getHttpServer()).get(url).set('Authorization', auth) };
  };
  const dev = () => as('noa.s');
  const viewer = () => as('dana.r');

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lists hardware models with how many items use them', async () => {
    const res = await viewer().get('/api/hardware-models').expect(200);
    const r650 = res.body.find((m: { id: string }) => m.id === ids.model.dellR650);
    expect(r650.inUse).toBeGreaterThan(0);
  });

  it('lists every office switch with what is plugged in', async () => {
    const res = await viewer().get('/api/office-switches').expect(200);
    const mk3f01 = res.body.find((c: { switch: { id: string } }) => c.switch.id === ids.officeSwitch.mk3f01);
    expect(mk3f01).toMatchObject({ switch: { name: 'mk-3f-01', portCount: 26 } });
    expect(mk3f01).not.toHaveProperty('canEdit');
    expect(mk3f01.connected.length).toBeGreaterThan(0);
  });

  it('lists floating devices', async () => {
    const res = await dev().get('/api/devices/floating').expect(200);
    const atlas05 = res.body.find((d: { id: string }) => d.id === ids.device.simAtlas05);
    expect(atlas05).toBeDefined();
    expect(atlas05).not.toHaveProperty('canEdit');
  });
});
