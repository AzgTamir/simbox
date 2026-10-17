import { Alert, AlertTitle } from '@mui/material';
import { type ApiRequestError } from '../api/api-error';
import { ErrorDetails } from './ErrorDetails';

/** An API refusal inside a form: a red box above the buttons. The form stays open and nothing typed is lost. */
export function ApiErrorAlert({ title, error }: { title: string; error: ApiRequestError }) {
  return (
    <Alert severity="error" sx={{ textAlign: 'left', fontSize: 13.5 }}>
      <AlertTitle sx={{ fontWeight: 600, fontSize: 'inherit', m: 0 }}>{title}</AlertTitle>
      {error.message}
      <ErrorDetails error={error} />
    </Alert>
  );
}
