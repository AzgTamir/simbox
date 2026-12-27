import { type ApiRequestError, errorText, statusLine } from '../api/api-error';
import { Button } from './Button';
import { useCopyToClipboard } from './useCopyToClipboard';

export function ErrorDetails({ error, open }: { error: ApiRequestError; open?: boolean }) {
  const copy = useCopyToClipboard();
  const facts: [string, string][] = [
    ['Status', statusLine(error)],
    ['Code', error.code],
    ['Request', `${error.method} ${error.path}`],
    ['Request ID', error.requestId],
  ];
  const copyDetails = () =>
    void copy(errorText(error), {
      copied: 'Details copied.',
      blocked: 'Copying is blocked here. Select the details and copy them.',
    });
  return (
    <details className="err-details" open={open}>
      <summary>Details for support</summary>
      <dl>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Button small onClick={copyDetails}>
        Copy details
      </Button>
    </details>
  );
}
