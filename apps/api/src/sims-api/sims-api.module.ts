import { type DynamicModule, Global, Module, type Provider } from '@nestjs/common';
import { simsClientProviders } from './clients';
import { fakeSimsProviders } from './fake';

/** real = SIMS_API_CALL() placeholders (wire them to SIMS); fake = in-memory SIMS with the demo data. */
export type SimsApiMode = 'real' | 'fake';

const tokenOf = (p: Provider) => ('provide' in p ? p.provide : p);

/** Provides every SIMS interface token, from the placeholder clients or from the fake. Global: import once. */
@Global()
@Module({})
export class SimsApiModule {
  static forRoot(mode: SimsApiMode): DynamicModule {
    const providers = mode === 'fake' ? fakeSimsProviders : simsClientProviders;
    return { module: SimsApiModule, providers, exports: providers.map(tokenOf) };
  }
}
