import { type ApiRequestError, errorText, statusLine } from '../api/api-error';
import { useToast } from './toasts/ToastProvider';
import { Button } from './Button';

/** Status, code, request and request id, with a Copy button. Support finds the request in the log by its id. */
export function ErrorDetails({ error, open }: { error: ApiRequestError; open?: boolean }) {
  const toast = useToast();
  const copy = () => {
    const text = errorText(error);
    const blocked = () => toast.show('Copying is blocked here. Select the details and copy them.');
    try {
      navigator.clipboard.writeText(text).then(() => toast.show('Details copied.'), blocked);
    } catch {
      blocked();
    }
  };
  return (
    <details className="err-details" open={open}>
      <summary>Details for support</summary>
      <dl>
        <div>
          <dt>Status</dt>
          <dd>{statusLine(error)}</dd>
        </div>
        <div>
          <dt>Code</dt>
          <dd>{error.code}</dd>
        </div>
        <div>
          <dt>Request</dt>
          <dd>
            {error.method} {error.path}
          </dd>
        </div>
        <div>
          <dt>Request ID</dt>
          <dd>{error.requestId}</dd>
        </div>
      </dl>
      <Button small onClick={copy}>
        Copy details
      </Button>
    </details>
  );
}
