import { type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { ids } from './demo/demo-ids';
import { USB_SWITCH_IDS } from './sims-api/fake/data/fake-usb-switches';
import { bearer, createTestApp } from './testing/test-app';

describe('SimBox API: hardware models, office and USB switches, floating devices (read only)', () => {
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

  it('lists every USB switch with who created it', async () => {
    const res = await viewer().get('/api/usb-switches').expect(200);
    expect(res.body.map((s: { name: string }) => s.name)).toEqual(['usb-lab-01', 'usb-lab-02', 'usb-qa-01']);
    expect(res.body[0]).toEqual({
      id: USB_SWITCH_IDS.hubLab1,
      name: 'usb-lab-01',
      ip: '10.40.1.21',
      type: 'USB 3.0 16-port',
      creator: 'itzik.b',
    });
  });

  it('shows every USB device on a USB port, and free ports as empty', async () => {
    const res = await viewer().get(`/api/usb-switches/${USB_SWITCH_IDS.hubLab1}/ports`).expect(200);
    expect(res.body).toHaveLength(16);
    expect(res.body[0]).toMatchObject({ portNumber: '1', clientId: 'lab1-p01' });
    expect(res.body[0].attachments).toEqual([
      { manufacture: 'Yubico', product: 'YubiKey 5 NFC', serialNumber: 'YK-23011', usb: '1-1.1' },
      { manufacture: 'Identiv', product: 'SCR3310 Smart Card Reader', serialNumber: 'SCR-118', usb: '1-1.2' },
    ]);
    expect(res.body[1]).toEqual({ portNumber: '2', clientId: 'lab1-p02', attachments: [] });
  });

  it('answers 404 for a USB switch SIMS does not have', async () => {
    await viewer().get('/api/usb-switches/no-such-switch/ports').expect(404);
  });
});
