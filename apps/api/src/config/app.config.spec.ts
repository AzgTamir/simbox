import { loadAppConfig } from './app.config';

describe('loadAppConfig', () => {
  it('uses the real SIMS and no test reset when nothing is set', () => {
    expect(loadAppConfig({})).toMatchObject({ simsApi: 'real', testReset: false });
  });

  it('accepts fake and the test reset flag', () => {
    expect(loadAppConfig({ SIMS_API: 'fake', ENABLE_TEST_RESET: 'true' })).toMatchObject({
      simsApi: 'fake',
      testReset: true,
    });
  });

  it('refuses a SIMS_API value it does not know instead of falling back to fake', () => {
    expect(() => loadAppConfig({ SIMS_API: 'fkae' })).toThrow('SIMS_API must be "real" or "fake"');
  });
});
