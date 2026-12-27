import { type Query } from '@tanstack/react-query';

export const REFRESH_INTERVAL_MS = 30_000;

/** For views where cables and devices change outside the UI: reload every 30 s, never in a background tab. */
export const pollWhileVisible = {
  refetchInterval: REFRESH_INTERVAL_MS,
  refetchIntervalInBackground: false,
} as const;

/**
 * The default `refetchInterval`: retry only while a refresh has failed and old data is still on screen.
 * A first load that failed is not retried; its page shows "Try again" instead.
 */
export const retryOnlyWhileRefreshFailed = (query: Query): number | false =>
  query.state.status === 'error' && query.state.data !== undefined ? REFRESH_INTERVAL_MS : false;
