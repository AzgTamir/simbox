import { type ApiRequestError } from '../api/api-error';
import { ErrorDetails } from './ErrorDetails';
import { Icon } from './icons';

/** Shown in place of a page that couldn't load. Its h1 is the page's only heading. */
export function ErrorPanel({ title, error, onRetry }: { title: string; error: ApiRequestError; onRetry: () => void }) {
  return (
    <div className="err-panel" role="alert">
      <Icon name="alert" />
      <h1>Couldn&apos;t load {title}</h1>
      <p>{error.message}</p>
      <div className="tools">
        <button className="btn primary" type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
      <ErrorDetails error={error} />
    </div>
  );
}
