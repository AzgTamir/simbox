import { type UseQueryResult } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { toApiError } from '../api/api-error';
import { ErrorPanel } from './ErrorPanel';

/**
 * A page's loads in one place: "Loading…", then the page, or "Couldn't load {title}" with Try again.
 * A failed load never shows old data: the menu resets a page's queries before it opens.
 */
export function PageQuery({
  title,
  queries,
  children,
}: {
  /** "the dashboard", "this site", … as in "Couldn't load the dashboard". */
  title: string;
  queries: UseQueryResult<unknown>[];
  children: () => ReactNode;
}) {
  const failed = queries.find((q) => q.isError && q.data === undefined);
  if (failed) {
    const retry = () => queries.filter((q) => q.isError).forEach((q) => void q.refetch());
    return <ErrorPanel title={title} error={toApiError(failed.error)} onRetry={retry} />;
  }
  if (queries.some((q) => q.data === undefined)) {
    return (
      <p className="loading" aria-busy="true">
        Loading…
      </p>
    );
  }
  return <>{children()}</>;
}
