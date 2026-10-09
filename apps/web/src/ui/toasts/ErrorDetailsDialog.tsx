import { type ApiRequestError } from '../../api/api-error';
import { AppDialog } from '../AppDialog';
import { ErrorDetails } from '../ErrorDetails';

/** Opened from a red toast's "Details". */
export function ErrorDetailsDialog({ error, onClose }: { error: ApiRequestError; onClose: () => void }) {
  return (
    <AppDialog title="What went wrong" onClose={onClose}>
      <div className="form">
        <p className="callout">{error.message}</p>
        <ErrorDetails error={error} open />
        <div className="form-foot">
          <button className="btn primary" type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </AppDialog>
  );
}
