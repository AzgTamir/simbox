import { type UseQueryResult } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { toApiError } from '../api/api-error';
import { ApiErrorAlert } from './ApiErrorAlert';
import { AppDialog } from './AppDialog';

/** A dialog that needs a list first: "Loading…", or why the list couldn't load, then the form. */
export function DialogQuery({
  title,
  onClose,
  queries,
  what,
  children,
}: {
  title: string;
  onClose: () => void;
  queries: UseQueryResult<unknown>[];
  /** "the racks", as in "Couldn't load the racks". */
  what: string;
  children: () => ReactNode;
}) {
  const failed = queries.find((q) => q.isError);
  if (!failed && queries.every((q) => q.data !== undefined)) return <>{children()}</>;
  return (
    <AppDialog title={title} onClose={onClose}>
      {failed ? (
        <ApiErrorAlert title={`Couldn't load ${what}`} error={toApiError(failed.error)} />
      ) : (
        <p className="loading" aria-busy="true">
          Loading…
        </p>
      )}
      <div className="form-foot">
        <button className="btn" type="button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </AppDialog>
  );
}
