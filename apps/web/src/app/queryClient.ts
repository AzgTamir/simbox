import { QueryClient } from '@tanstack/react-query';
import { retryOnlyWhileRefreshFailed } from '../api/refetchPolicy';

/**
 * The lab changes outside the UI, so queries refetch on window focus and reconnect (TanStack defaults), and some
 * views poll (`pollWhileVisible`). No retries: a failed first load shows its error at once. A failed refresh keeps the
 * old data and is retried every 30 s until it works.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnReconnect: true, refetchInterval: retryOnlyWhileRefreshFailed },
      mutations: { retry: false },
    },
  });
}
