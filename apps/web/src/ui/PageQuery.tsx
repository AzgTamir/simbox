import { type UseQueryResult } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { toApiError } from '../api/api-error';
import { ErrorPanel } from './ErrorPanel';
import { Loading } from './Loading';
import { firstLoadFailure, isAnyLoading } from './queryStatus';
import { RefreshFailedNotice } from './RefreshFailedNotice';

/**
 * A page's loads in one place: a skeleton, then the page, or "Couldn't load {title}" with Try again.
 * A failed refresh while the page has data keeps the old data on screen under a notice.
 */
export function PageQuery({
  title,
  queries,
  fallback,
  children,
}: {
  /** As in "Couldn't load the dashboard". */
  title: string;
  queries: UseQueryResult<unknown>[];
  fallback?: ReactNode;
  children: () => ReactNode;
}) {
  const failed = firstLoadFailure(queries);
  if (failed) {
    const retry = () => queries.filter((q) => q.isError).forEach((q) => void q.refetch());
    return <ErrorPanel title={title} error={toApiError(failed.error)} onRetry={retry} />;
  }
  if (isAnyLoading(queries)) return <>{fallback ?? <Loading />}</>;
  return (
    <>
      <RefreshFailedNotice queries={queries} />
      {children()}
    </>
  );
}
