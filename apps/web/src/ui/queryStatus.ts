import { type UseQueryResult } from '@tanstack/react-query';

type AnyQuery = UseQueryResult<unknown>;

/** A query that failed with nothing to show: the page shows an error panel. */
export const firstLoadFailure = (queries: AnyQuery[]): AnyQuery | undefined =>
  queries.find((q) => q.isError && q.data === undefined);

/** Queries whose refresh failed while old data is still on screen. */
export const failedRefreshes = (queries: AnyQuery[]): AnyQuery[] =>
  queries.filter((q) => q.isError && q.data !== undefined);

export const isAnyLoading = (queries: AnyQuery[]): boolean => queries.some((q) => q.data === undefined);
