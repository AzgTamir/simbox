import { type ApiRequestError } from '../api/api-error';
import { ErrorDetails } from './ErrorDetails';
import { Icon } from './icons';

/** An API refusal inside a form: a red box above the buttons. The form stays open and nothing typed is lost. */
export function ApiErrorAlert({ title, error }: { title: string; error: ApiRequestError }) {
  return (
    <div className="api-err" role="alert">
      <Icon name="alert" />
      <div>
        <b>{title}</b>
        <p>{error.message}</p>
        <ErrorDetails error={error} />
      </div>
    </div>
  );
}
