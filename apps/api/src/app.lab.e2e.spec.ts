import { type INestApplication } from '@nestjs/common';
import { ApiErrorCode, SimBoxMessages } from '@simbox/contracts';
import request from 'supertest';
import { ids } from './demo/demo-ids';
import { bearer, createTestApp } from './testing/test-app';

describe('SimBox API: lab setup, office switches and permissions (read only)', () => {
  let app: INestApplication;
  const as = (userName: string) => {
    const auth = bearer(userName);
    return { get: (url: string) => request(app.getHttpServer()).get(url).set('Authorization', auth) };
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

  it('shows lab setup the rack space with the project that owns it', async () => {
    const res = await lab().get('/api/rack-space').expect(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.some((s: { projectId: string }) => s.projectId === ids.project.atlas)).toBe(true);
    const caps = await lab().get('/api/capabilities').expect(200);
    expect(caps.body.labSetup).toBe(true);
  });

  it('refuses rack space to others without naming who could see it', async () => {
    const res = await dev().get('/api/rack-space').expect(403);
    expect(res.body).toMatchObject({ code: ApiErrorCode.Forbidden, message: SimBoxMessages.notAllowed });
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

  it('shows a project permission list to its admins only', async () => {
    await dev().get(`/api/projects/${ids.project.borealis}/permissions`).expect(200);
    await dev().get(`/api/projects/${ids.project.atlas}/permissions`).expect(403);
    await viewer().get(`/api/projects/${ids.project.atlas}/permissions`).expect(403);
  });
});
