import { type UseQueryResult } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { toApiError } from '../api/api-error';
import { ApiErrorAlert } from './ApiErrorAlert';
import { AppDialog } from './AppDialog';
import { Loading } from './Loading';
import { DialogQueriesContext } from './refreshFailedQueries';
import { Button } from './Button';
import { FormActions } from './layout';

/** A dialog that needs a list first: a skeleton, or why the list couldn't load, then the form (with a notice above it if a refresh fails). */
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
  // Only a load with nothing to show is an error: a failed background refetch (focus, poll) must not replace an open form.
  const failed = queries.find((q) => q.isError && q.data === undefined);
  if (!failed && queries.every((q) => q.data !== undefined)) {
    // A failed refresh shows its notice inside the dialog (AppDialog reads the context); the form itself is not touched.
    return <DialogQueriesContext value={queries}>{children()}</DialogQueriesContext>;
  }
  return (
    <AppDialog title={title} onClose={onClose}>
      {failed ? <ApiErrorAlert title={`Couldn't load ${what}`} error={toApiError(failed.error)} /> : <Loading />}
      <FormActions>
        <Button onClick={onClose}>Cancel</Button>
      </FormActions>
    </AppDialog>
  );
}
