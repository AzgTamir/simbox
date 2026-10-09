import { type ClassProvider } from '@nestjs/common';
import { type ApiException } from '../../common/api-exception';
import { SIMS } from '../sims-api.tokens';
import { simsClientProviders } from './index';

/** Until they're wired, every placeholder answers 501 SIMS_API_NOT_WIRED instead of guessing at SIMS. */
describe('SIMS placeholder clients', () => {
  const providers = simsClientProviders as ClassProvider[];

  it('cover every SIMS token once', () => {
    expect(new Set(providers.map((p) => p.provide))).toEqual(new Set(Object.values(SIMS)));
  });

  it.each(providers.map((p) => [p.useClass.name, p.useClass] as const))(
    '%s answers 501 on every call',
    async (_name, Client) => {
      const client = new Client() as Record<string, () => Promise<unknown>>;
      const methods = Object.getOwnPropertyNames(Client.prototype).filter((m) => m !== 'constructor');
      expect(methods.length).toBeGreaterThan(0);
      for (const m of methods) {
        const e = (await client[m]().catch((err: ApiException) => err)) as ApiException;
        expect([e.getStatus(), e.code]).toEqual([501, 'SIMS_API_NOT_WIRED']);
      }
    },
  );
});
