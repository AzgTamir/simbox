import { onSessionEnded } from '../auth/sessionEvents';
import { setToken } from '../auth/token';
import { json, stubFetch } from '../test/renderWithLab';
import { ApiRequestError, StatusMessages } from './api-error';
import { apiBase, http, request } from './http';

describe('http', () => {
  it('sends the token and the query, and reads JSON', async () => {
    setToken('abc');
    const calls = stubFetch(json(200, { ok: 1 }));
    await expect(http.get('/search', { q: 'atlas', site: '' })).resolves.toEqual({ ok: 1 });
    expect(calls[0].url).toBe('/api/search?q=atlas');
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBe('Bearer abc');
  });

  it('turns an API refusal into one error with the request id', async () => {
    stubFetch(json(403, { code: 'ITEM_RESTRICTED', message: "You can't see this item.", requestId: 'r-1' }));
    const err = await http.get('/items/device/d9').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiRequestError);
    expect(err).toMatchObject({
      status: 403,
      code: 'ITEM_RESTRICTED',
      message: "You can't see this item.",
      requestId: 'r-1',
    });
  });

  it('takes the request id from the header when the body has none', async () => {
    stubFetch(json(403, { code: 'FORBIDDEN', message: "You can't do that here." }, { 'X-Request-Id': 'hdr-9' }));
    await expect(http.get('/dashboard')).rejects.toMatchObject({ requestId: 'hdr-9' });
  });

  it('says plainly when nothing answers', async () => {
    stubFetch(new TypeError('Failed to fetch'));
    await expect(http.get('/dashboard')).rejects.toMatchObject({
      status: 0,
      code: 'NO_RESPONSE',
      message: StatusMessages.noResponse,
    });
  });

  it('hides server error details', async () => {
    stubFetch(json(500, { code: 'INTERNAL', message: 'TypeError at line 3' }));
    await expect(http.get('/dashboard')).rejects.toMatchObject({ message: StatusMessages.server });
  });

  it('ends the session on 401, but not for a wrong password', async () => {
    const ended = vi.fn();
    const off = onSessionEnded(ended);
    stubFetch(
      json(401, { code: 'UNAUTHORIZED', message: 'Your session ended. Sign in again.' }),
      json(401, { code: 'BAD_CREDENTIALS', message: 'Wrong username or password.' }),
    );
    await http.get('/me').catch(() => undefined);
    await request('POST', '/auth/login', { body: {}, session: false }).catch(() => undefined);
    off();
    expect(ended).toHaveBeenCalledTimes(1);
  });

  it('returns nothing for 204', async () => {
    stubFetch(new Response(null, { status: 204 }));
    await expect(http.post('/auth/logout', undefined, { session: false })).resolves.toBeUndefined();
  });
});

describe('API base', () => {
  afterEach(() => {
    delete window.__SIMBOX_CONFIG__;
    vi.resetModules();
  });

  it('is /api unless /config.js says otherwise', async () => {
    expect((await import('./http')).API_BASE).toBe('/api');
    vi.resetModules();
    window.__SIMBOX_CONFIG__ = { apiBaseUrl: 'https://simbox.example.com/api' };
    expect((await import('./http')).API_BASE).toBe('https://simbox.example.com/api');
  });

  it('falls back to /api for an empty or blank setting, and drops a trailing slash', () => {
    expect(apiBase('')).toBe('/api');
    expect(apiBase('   ')).toBe('/api');
    expect(apiBase('/')).toBe('/api');
    expect(apiBase(undefined)).toBe('/api');
    expect(apiBase('https://simbox.example.com/api/')).toBe('https://simbox.example.com/api');
    expect(apiBase(' https://simbox.example.com/api// ')).toBe('https://simbox.example.com/api');
  });
});
