import { type Query } from '@tanstack/react-query';
import { VISIBLE_TAB_POLLING_INTERVAL_MS } from './visibleTabPolling';

/** How long to wait before trying again after a refresh failed. The same 30 s as the views that poll. */
export const FAILED_REFRESH_RETRY_INTERVAL_MS = VISIBLE_TAB_POLLING_INTERVAL_MS;

/**
 * The default `refetchInterval` of every query: retry only while a refresh has failed and old data is still on screen.
 * A query that loads fine, or never loaded, is not polled (a first-load failure shows "Try again" instead).
 * Views that always poll set their own `refetchInterval` (see `visibleTabPollingOptions`), which retries too.
 * Paused in a background tab (TanStack's default `refetchIntervalInBackground: false`).
 */
export const retryOnlyWhileRefreshFailed = (query: Query): number | false =>
  query.state.status === 'error' && query.state.data !== undefined ? FAILED_REFRESH_RETRY_INTERVAL_MS : false;
