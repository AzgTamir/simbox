import { type UseQueryResult } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { toApiError } from '../api/api-error';
import { ErrorPanel } from './ErrorPanel';
import { Loading } from './Loading';
import { RefreshFailedNotice } from './RefreshFailedNotice';

/**
 * A page's loads in one place: a skeleton, then the page, or "Couldn't load {title}" with Try again.
 * Only a load with nothing to show is an error: if a poll, focus or reconnect refetch fails while the page already has
 * data, the old data stays on screen under a "Couldn't refresh this" notice, which goes away once a retry works.
 * (The menu resets a page's queries before it opens, so a freshly opened page starts clean.)
 */
export function PageQuery({
  title,
  queries,
  fallback,
  children,
}: {
  /** "the dashboard", "this site", … as in "Couldn't load the dashboard". */
  title: string;
  queries: UseQueryResult<unknown>[];
  /** Shown while loading; shaped like the page so it doesn't jump. Default: plain skeleton lines. */
  fallback?: ReactNode;
  children: () => ReactNode;
}) {
  const failed = queries.find((q) => q.isError && q.data === undefined);
  if (failed) {
    const retry = () => queries.filter((q) => q.isError).forEach((q) => void q.refetch());
    return <ErrorPanel title={title} error={toApiError(failed.error)} onRetry={retry} />;
  }
  if (queries.some((q) => q.data === undefined)) {
    return <>{fallback ?? <Loading />}</>;
  }
  return (
    <>
      <RefreshFailedNotice queries={queries} />
      {children()}
    </>
  );
}
