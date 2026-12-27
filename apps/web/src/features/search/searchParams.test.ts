import { filtersFromParams, paramsFromFilters, shareLink } from './searchParams';

describe('search filters in the URL', () => {
  it('reads only known, non-empty filters', () => {
    const f = filtersFromParams(new URLSearchParams('q=atlas&site=&kind=device&bogus=1'));
    expect(f).toEqual({ q: 'atlas', kind: 'device' });
  });

  it('round-trips and builds the share link', () => {
    const f = { q: ' atlas ', project: 'none', connected: 'no' as const };
    expect(paramsFromFilters(f).toString()).toBe('q=atlas&project=none&connected=no');
    expect(filtersFromParams(paramsFromFilters(f))).toEqual({ q: 'atlas', project: 'none', connected: 'no' });
    expect(shareLink(f)).toBe('/search?q=atlas&project=none&connected=no');
    expect(shareLink({})).toBe('/search');
  });

  it('drops filters that are only spaces, and encodes what needs it', () => {
    expect(filtersFromParams(new URLSearchParams('q=%20%20&tag=t1'))).toEqual({ tag: 't1' });
    expect(shareLink({ q: '   ' })).toBe('/search');
    expect(shareLink({ q: 'a&b c' })).toBe('/search?q=a%26b+c');
  });
});
