import { QueryClient } from '@tanstack/react-query';
import { isOnPage, pageAt, PAGES, resetPage } from './pages';

const page = (key: string) => PAGES.find((p) => p.key === key)!;

describe('pages', () => {
  it('knows the page for a path and anything below it, but not for a longer name', () => {
    expect(isOnPage('/sites', page('sites'))).toBe(true);
    expect(isOnPage('/sites/r1', page('sites'))).toBe(true);
    expect(isOnPage('/sitesx', page('sites'))).toBe(false);
    expect(pageAt('/usb-switches').key).toBe('usb-switches');
  });

  it('falls back to the dashboard for an unknown path', () => {
    expect(pageAt('/nowhere').key).toBe('dashboard');
    expect(pageAt('/').key).toBe('dashboard');
  });

  it('has a unique key and path per page', () => {
    expect(new Set(PAGES.map((p) => p.key)).size).toBe(PAGES.length);
    expect(new Set(PAGES.map((p) => p.path)).size).toBe(PAGES.length);
  });

  it('resets only the queries the page reads', async () => {
    const qc = new QueryClient();
    qc.setQueryData(['usb-switches'], ['old']);
    qc.setQueryData(['usb-ports', 'u1'], ['old']);
    qc.setQueryData(['dashboard'], { kept: true });
    resetPage(qc, page('usb-switches'));
    expect(qc.getQueryData(['usb-switches'])).toBeUndefined();
    expect(qc.getQueryData(['usb-ports', 'u1'])).toBeUndefined();
    expect(qc.getQueryData(['dashboard'])).toEqual({ kept: true });
  });
});
