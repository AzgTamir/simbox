/** How often a view that can drift (rack view, item drawer, floating devices) reloads while the tab is visible. */
export const VISIBLE_TAB_POLLING_INTERVAL_MS = 30_000;

/** Spread into a query's options: poll every 30 s, but never while the tab is in the background. */
export const visibleTabPollingOptions = {
  refetchInterval: VISIBLE_TAB_POLLING_INTERVAL_MS,
  refetchIntervalInBackground: false,
} as const;
