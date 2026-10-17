import { Alert } from '@mui/material';
import { type UseQueryResult } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { FAILED_REFRESH_RETRY_INTERVAL_MS } from '../api/failedRefreshRetry';
import { formatClockTime } from './format';

/** Re-reads the clock every second, only while the component that calls it is on screen. */
function useNowEverySecond(): number {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return nowMs;
}

/**
 * Shown when a background refresh failed (a poll, a refocus or a reconnect) while the old data is still on screen.
 * The old data stays; this says so, since when it was fresh, and when the next try comes. It goes away by itself once a
 * try works. Nothing here is a first-load failure: those show an error panel instead (see `PageQuery`, `DialogQuery`).
 * A polite status region, so a screen reader mentions it without interrupting. The countdown is hidden from it
 * (it would be read out every second).
 */
export function RefreshFailedNotice({ queries }: { queries: UseQueryResult<unknown>[] }) {
  const failed = queries.filter((q) => q.isError && q.data !== undefined);
  if (failed.length === 0) return null;
  return <RefreshFailedMessage failed={failed} />;
}

function RefreshFailedMessage({ failed }: { failed: UseQueryResult<unknown>[] }) {
  const nowMs = useNowEverySecond();
  const oldestDataMs = Math.min(...failed.map((q) => q.dataUpdatedAt));
  const nextTryMs = Math.max(...failed.map((q) => q.errorUpdatedAt)) + FAILED_REFRESH_RETRY_INTERVAL_MS;
  const secondsToNextTry = Math.ceil((nextTryMs - nowMs) / 1000);
  const isTryingNow = failed.some((q) => q.isFetching) || secondsToNextTry <= 0;
  return (
    <Alert severity="warning" role="status" aria-live="polite" sx={{ mb: 1.5, textAlign: 'left' }}>
      Couldn&apos;t refresh this. Showing the last data from {formatClockTime(oldestDataMs)}.
      <span aria-hidden="true">{isTryingNow ? ' Trying again…' : ` Trying again in ${secondsToNextTry} s.`}</span>
    </Alert>
  );
}
