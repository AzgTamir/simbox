import { QueryClient } from '@tanstack/react-query';

/**
 * No retries, no refetch on focus or reconnect, no polling: a failed load shows its error at once,
 * and the screen goes quiet when it has loaded (the e2e failure injector waits for that).
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false },
      mutations: { retry: false },
    },
  });
}
