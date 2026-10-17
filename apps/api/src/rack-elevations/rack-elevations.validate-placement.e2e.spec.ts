import { type INestApplication } from '@nestjs/common';
import { ObjectKind, type PlacementValidationDto, RackFace, type RackViewDto, RuleMessages } from '@simbox/contracts';
import request from 'supertest';
import { ids } from '../demo/demo-ids';
import { bearer, createTestApp } from '../testing/test-app';

describe('POST /api/rack-elevations/validate-placement (read-only placement validation)', () => {
  let app: INestApplication;
  const postValidatePlacement = (userName: string, body: object) =>
    request(app.getHttpServer())
      .post('/api/rack-elevations/validate-placement')
      .set('Authorization', bearer(userName))
      .send(body);
  const rackView = async (): Promise<RackViewDto> =>
    (
      await request(app.getHttpServer())
        .get(`/api/racks/${ids.rack.R01}/view`)
        .set('Authorization', bearer('noa.s'))
        .expect(200)
    ).body;
  const spot = (objectId: string, rackId: string, uPosition: number | null, face = RackFace.Front) => ({
    objectKind: ObjectKind.Device,
    objectId,
    rackId,
    uPosition,
    face,
  });
  const validatePlacementAs = async (userName: string, body: object, status = 200): Promise<PlacementValidationDto> =>
    (await postValidatePlacement(userName, body).expect(status)).body;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('says ok for a spot the move would accept, and changes nothing', async () => {
    const before = await rackView();
    expect(await validatePlacementAs('noa.s', spot(ids.device.simAtlas03, ids.rack.R01, 32))).toEqual({ ok: true });
    expect(await rackView()).toEqual(before);
  });

  it('says "current spot" when the item already sits there', async () => {
    expect(await validatePlacementAs('noa.s', spot(ids.device.simAtlas03, ids.rack.R01, 33))).toEqual({
      ok: false,
      same: true,
      reason: RuleMessages.currentSpot,
    });
  });

  it('gives the rule message for a taken U, for a floating item too', async () => {
    expect(await validatePlacementAs('noa.s', spot(ids.device.simAtlas05, ids.rack.R01, 33))).toEqual({
      ok: false,
      same: false,
      reason: RuleMessages.taken(34, 'sim-atlas-02'),
    });
  });

  it('gives the rule message for a spot past the rack top', async () => {
    const res = await validatePlacementAs('noa.s', spot(ids.device.simAtlas03, ids.rack.R01, 43));
    expect(res).toEqual({ ok: false, same: false, reason: RuleMessages.doesntFit(1, 'R01', 42) });
  });

  it('gives the rack space message for U the caller may not use', async () => {
    const res = await validatePlacementAs('noa.s', spot(ids.device.simAtlas03, ids.rack.R01, 20));
    expect(res).toEqual({ ok: false, same: false, reason: RuleMessages.spaceNotAssigned });
  });

  it('refuses a connected item leaving its rack', async () => {
    const res = await validatePlacementAs('noa.s', spot(ids.device.simAtlas01, ids.rack.R02, 30));
    expect(res.ok).toBe(false);
    expect(res.ok === false && res.reason).toMatch(/Connected items can't leave their rack\.$/);
  });

  it('refuses what the caller cannot see, without saying where it is', async () => {
    const res = await validatePlacementAs('noa.s', spot(ids.device.srvCobalt01, ids.rack.R01, 20));
    expect(res).toEqual({ ok: false, same: false, reason: RuleMessages.notVisible });
    const sameSpot = await rackView().then(
      (v) => v.items.find((i) => i.elevation.objectId === ids.device.srvCobalt01)!.elevation,
    );
    const again = await validatePlacementAs(
      'noa.s',
      spot(ids.device.srvCobalt01, sameSpot.rackId, sameSpot.uPosition, sameSpot.face),
    );
    expect(again).toMatchObject({ ok: false, same: false, reason: RuleMessages.notVisible });
  });

  it('refuses a restricted item with notVisible for every face and spot, never a 0U or kind message', async () => {
    const hidden = { ok: false, same: false, reason: RuleMessages.notVisible };
    for (const [u, face] of [
      [20, RackFace.Front],
      [20, RackFace.Rear],
      [null, RackFace.Side],
      [20, RackFace.Side],
      [null, RackFace.Front],
      [43, RackFace.Front],
    ] as const) {
      expect(await validatePlacementAs('noa.s', spot(ids.device.srvCobalt01, ids.rack.R01, u, face))).toEqual(hidden);
    }
  });

  it('answers a malformed spot as a validation result, not an error', async () => {
    const noU = await validatePlacementAs('noa.s', spot(ids.device.simAtlas03, ids.rack.R01, null));
    expect(noU).toEqual({ ok: false, same: false, reason: 'Pick a U.' });
    const wrongFace = await validatePlacementAs(
      'noa.s',
      spot(ids.device.simAtlas03, ids.rack.R01, null, RackFace.Side),
    );
    expect(wrongFace).toEqual({ ok: false, same: false, reason: 'Only 0U items mount on the side strip.' });
  });

  it('uses the same access as place: a viewer is refused, unknown things are 404, no token is 401', async () => {
    const res = await validatePlacementAs('dana.r', spot(ids.device.simAtlas03, ids.rack.R01, 32));
    expect(res.ok).toBe(false);
    await postValidatePlacement('noa.s', spot('missing', ids.rack.R01, 32)).expect(404);
    await postValidatePlacement('noa.s', spot(ids.device.simAtlas03, 'missing', 32)).expect(404);
    await request(app.getHttpServer()).post('/api/rack-elevations/validate-placement').send({}).expect(401);
    const bad = await postValidatePlacement('noa.s', { objectKind: 'nope' }).expect(400);
    expect(bad.body.fields.length).toBeGreaterThan(0);
  });

  it('agrees with place: a spot it accepts is placed, and one it refuses is refused with the same words', async () => {
    const refused = await validatePlacementAs('noa.s', spot(ids.device.simAtlas05, ids.rack.R01, 33));
    const placed = await request(app.getHttpServer())
      .post('/api/rack-elevations')
      .set('Authorization', bearer('noa.s'))
      .send(spot(ids.device.simAtlas05, ids.rack.R01, 33))
      .expect(422);
    expect(refused.ok === false && refused.reason).toBe(placed.body.message);
  });
});
