import { RequestContext } from '../../common/request-context';

/** Fake SIMS JWTs are `fake-token.<userName>`. Only the fake reads them. */
export const FAKE_TOKEN_PREFIX = 'fake-token.';

export const fakeTokenFor = (userName: string): string => `${FAKE_TOKEN_PREFIX}${userName}`;

export const userNameFromToken = (token: string | null): string | null =>
  token?.startsWith(FAKE_TOKEN_PREFIX) ? token.slice(FAKE_TOKEN_PREFIX.length) : null;

/** Runs `fn` as if `userName` sent the request. For specs, the seed and scripts. */
export const runAs = <T>(userName: string, fn: () => T): T =>
  RequestContext.run({ requestId: `req_as_${userName}`, token: fakeTokenFor(userName) }, fn);
