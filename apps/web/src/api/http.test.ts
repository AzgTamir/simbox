import { StatusCodes } from 'http-status-codes';
import { onSessionEnded } from '../auth/sessionEvents';
import { setToken } from '../auth/token';
import { fakeResponse, json, stubFetch } from '../test/fetchStubs';
import { ApiRequestError, NO_RESPONSE_STATUS, StatusMessages } from './api-error';
import { apiBase, http, request } from './http';

const headersOf = (init: RequestInit) => init.headers as Record<string, string>;

describe('http', () => {
  it('sends the token and the query, and reads JSON', async () => {
    setToken('abc');
    const calls = stubFetch(json(StatusCodes.OK, { ok: 1 }));
    await expect(http.get('/search', { q: 'atlas', site: '' })).resolves.toEqual({ ok: 1 });
    expect(calls[0].url).toBe('/api/search?q=atlas');
    expect(headersOf(calls[0].init).Authorization).toBe('Bearer abc');
  });

  it('sends no token when signed out, and no body on a GET', async () => {
    const calls = stubFetch(json(StatusCodes.OK, {}));
    await http.get('/me');
    expect(headersOf(calls[0].init).Authorization).toBeUndefined();
    expect(headersOf(calls[0].init)['Content-Type']).toBeUndefined();
    expect(calls[0].init.body).toBeUndefined();
  });

  it('leaves out empty, null and undefined query values, but keeps 0', async () => {
    const calls = stubFetch(json(StatusCodes.OK, {}));
    await http.get('/search', { q: '', site: null, room: undefined, page: 0 });
    expect(calls[0].url).toBe('/api/search?page=0');
  });

  it('posts JSON, with an empty object when there is no body', async () => {
    const calls = stubFetch(json(StatusCodes.OK, {}), json(StatusCodes.OK, {}));
    await http.post('/auth/login', { userName: 'noa.s' });
    await http.post('/auth/logout');
    expect(calls[0].init.body).toBe('{"userName":"noa.s"}');
    expect(headersOf(calls[0].init)['Content-Type']).toBe('application/json');
    expect(calls[1].init.body).toBe('{}');
  });

  it('turns an API refusal into one error with the request id', async () => {
    stubFetch(
      json(StatusCodes.FORBIDDEN, { code: 'ITEM_RESTRICTED', message: "You can't see this item.", requestId: 'r-1' }),
    );
    const err = await http.get('/items/device/d9').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiRequestError);
    expect(err).toMatchObject({
      status: StatusCodes.FORBIDDEN,
      code: 'ITEM_RESTRICTED',
      message: "You can't see this item.",
      requestId: 'r-1',
      method: 'GET',
      path: '/api/items/device/d9',
    });
  });

  it('takes the request id from the header when the body has none', async () => {
    stubFetch(
      json(
        StatusCodes.FORBIDDEN,
        { code: 'FORBIDDEN', message: "You can't do that here." },
        { 'X-Request-Id': 'hdr-9' },
      ),
    );
    await expect(http.get('/dashboard')).rejects.toMatchObject({ requestId: 'hdr-9' });
  });

  it('keeps the status when an error body is not JSON', async () => {
    stubFetch(fakeResponse(StatusCodes.NOT_FOUND, '<html>Not Found</html>'));
    await expect(http.get('/rooms/x/view')).rejects.toMatchObject({
      status: StatusCodes.NOT_FOUND,
      code: 'HTTP_404',
      message: StatusMessages.notFound,
      requestId: 'none',
    });
  });

  it('says plainly when nothing answers', async () => {
    stubFetch(new TypeError('Failed to fetch'));
    await expect(http.get('/dashboard')).rejects.toMatchObject({
      status: NO_RESPONSE_STATUS,
      code: 'NO_RESPONSE',
      message: StatusMessages.noResponse,
    });
  });

  it('hides server error details', async () => {
    stubFetch(json(StatusCodes.INTERNAL_SERVER_ERROR, { code: 'INTERNAL', message: 'TypeError at line 3' }));
    await expect(http.get('/dashboard')).rejects.toMatchObject({ message: StatusMessages.server });
  });

  it('ends the session on 401, but not for a wrong password', async () => {
    const ended = jest.fn();
    const off = onSessionEnded(ended);
    stubFetch(
      json(StatusCodes.UNAUTHORIZED, { code: 'UNAUTHORIZED', message: 'Your session ended. Sign in again.' }),
      json(StatusCodes.UNAUTHORIZED, { code: 'BAD_CREDENTIALS', message: 'Wrong username or password.' }),
    );
    await http.get('/me').catch(() => undefined);
    await request('POST', '/auth/login', { body: {}, session: false }).catch(() => undefined);
    off();
    expect(ended).toHaveBeenCalledTimes(1);
  });

  it('does not end the session for other refusals', async () => {
    const ended = jest.fn();
    const off = onSessionEnded(ended);
    stubFetch(json(StatusCodes.FORBIDDEN, { code: 'FORBIDDEN', message: 'no' }));
    await http.get('/me').catch(() => undefined);
    off();
    expect(ended).not.toHaveBeenCalled();
  });

  it('returns nothing for 204 or an empty body', async () => {
    stubFetch(fakeResponse(StatusCodes.NO_CONTENT, null), fakeResponse(StatusCodes.OK, ''));
    await expect(http.post('/auth/logout', undefined, { session: false })).resolves.toBeUndefined();
    await expect(http.get('/nothing')).resolves.toBeUndefined();
  });
});

describe('API base', () => {
  afterEach(() => {
    delete window.__SIMBOX_CONFIG__;
    jest.resetModules();
  });

  it('is /api unless /config.js says otherwise', async () => {
    expect((await import('./http')).API_BASE).toBe('/api');
    jest.resetModules();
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
