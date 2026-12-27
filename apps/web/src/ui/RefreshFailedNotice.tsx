import { Alert } from '@mui/material';
import { type UseQueryResult } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { REFRESH_INTERVAL_MS } from '../api/refetchPolicy';
import { formatClockTime } from './format';
import { failedRefreshes } from './queryStatus';

function useNowEverySecond(): number {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return nowMs;
}

/**
 * Says that a background refresh failed while old data is on screen, since when the data is, and when the next try
 * comes. Goes away once a try works. First-load failures are not its business (see PageQuery).
 */
export function RefreshFailedNotice({ queries }: { queries: UseQueryResult<unknown>[] }) {
  const failed = failedRefreshes(queries);
  if (failed.length === 0) return null;
  return <RefreshFailedMessage failed={failed} />;
}

function RefreshFailedMessage({ failed }: { failed: UseQueryResult<unknown>[] }) {
  const nowMs = useNowEverySecond();
  const oldestDataMs = Math.min(...failed.map((q) => q.dataUpdatedAt));
  const nextTryMs = Math.max(...failed.map((q) => q.errorUpdatedAt)) + REFRESH_INTERVAL_MS;
  const secondsToNextTry = Math.ceil((nextTryMs - nowMs) / 1000);
  const isTryingNow = failed.some((q) => q.isFetching) || secondsToNextTry <= 0;
  // The countdown is hidden from screen readers: it would be read out every second.
  return (
    <Alert severity="warning" role="status" aria-live="polite" sx={{ mb: 1.5, textAlign: 'left' }}>
      Couldn&apos;t refresh this. Showing the last data from {formatClockTime(oldestDataMs)}.
      <span aria-hidden="true">{isTryingNow ? ' Trying again…' : ` Trying again in ${secondsToNextTry} s.`}</span>
    </Alert>
  );
}
