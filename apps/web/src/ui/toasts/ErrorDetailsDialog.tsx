import { Stack } from '@mui/material';
import { type ApiRequestError } from '../../api/api-error';
import { AppDialog } from '../AppDialog';
import { Button } from '../Button';
import { ErrorDetails } from '../ErrorDetails';
import { Callout, FormActions } from '../layout';

/** Opened from a red toast's "Details". */
export function ErrorDetailsDialog({ error, onClose }: { error: ApiRequestError; onClose: () => void }) {
  return (
    <AppDialog title="What went wrong" onClose={onClose}>
      <Stack gap="12px">
        <Callout>{error.message}</Callout>
        <ErrorDetails error={error} open />
        <FormActions>
          <Button primary onClick={onClose}>
            Close
          </Button>
        </FormActions>
      </Stack>
    </AppDialog>
  );
}
