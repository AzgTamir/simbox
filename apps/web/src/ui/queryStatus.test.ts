import { type UseQueryResult } from '@tanstack/react-query';
import { failedRefreshes, firstLoadFailure, isAnyLoading } from './queryStatus';

const q = (over: Partial<UseQueryResult<unknown>>) =>
  ({ data: undefined, isError: false, ...over }) as UseQueryResult<unknown>;

describe('query status', () => {
  const loading = q({});
  const loaded = q({ data: 1 });
  const failedFirst = q({ isError: true });
  const failedRefresh = q({ isError: true, data: 1 });

  it('finds a first load that failed, not a refresh that failed', () => {
    expect(firstLoadFailure([loaded, failedRefresh, failedFirst])).toBe(failedFirst);
    expect(firstLoadFailure([loaded, failedRefresh])).toBeUndefined();
    expect(firstLoadFailure([])).toBeUndefined();
  });

  it('lists refreshes that failed while data is on screen', () => {
    expect(failedRefreshes([loaded, failedRefresh, failedFirst])).toEqual([failedRefresh]);
  });

  it('is loading while any query has no data yet; falsy data still counts as data', () => {
    expect(isAnyLoading([loaded, loading])).toBe(true);
    expect(isAnyLoading([loaded, q({ data: 0 }), q({ data: null })])).toBe(false);
    expect(isAnyLoading([])).toBe(false);
  });
});
