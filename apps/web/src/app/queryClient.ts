import { QueryClient } from '@tanstack/react-query';
import { retryOnlyWhileRefreshFailed } from '../api/failedRefreshRetry';

/**
 * The lab can change outside the UI (the owner's CLI), so the UI refetches whenever it can be sure to be looked at:
 * on window focus and on reconnect (both TanStack defaults, left on) and, for the views where drift matters, every 30 s
 * while the tab is visible (see `visibleTabPollingOptions`). No retries: a failed load shows its error at once.
 * If a refresh fails while old data is on screen, the data stays, a `RefreshFailedNotice` says so, and the query tries
 * again every 30 s until it works (`retryOnlyWhileRefreshFailed`; other queries are not polled).
 * (The e2e failure injector used to rely on a quiet screen; polling is per view and paused in the background.)
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnReconnect: true, refetchInterval: retryOnlyWhileRefreshFailed },
      mutations: { retry: false },
    },
  });
}
