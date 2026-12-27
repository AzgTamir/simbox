import { type ApiRequestError } from '../api/api-error';
import { ApiErrorAlert } from './ApiErrorAlert';
import { Button } from './Button';
import { Tools } from './layout';

/** A load that failed inside a card or the drawer: what went wrong, and Try again when trying can help. */
export function InlineError({
  title,
  error,
  onRetry,
}: {
  title: string;
  error: ApiRequestError;
  onRetry?: () => void;
}) {
  return (
    <>
      <ApiErrorAlert title={title} error={error} />
      {onRetry && (
        <Tools mb="14px">
          <Button small onClick={onRetry}>
            Try again
          </Button>
        </Tools>
      )}
    </>
  );
}
