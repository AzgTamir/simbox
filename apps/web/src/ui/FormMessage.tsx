import { FormHelperText } from '@mui/material';
import { type FieldErrors, type FieldValues } from 'react-hook-form';
import { type ApiRequestError } from '../api/api-error';
import { ApiErrorAlert } from './ApiErrorAlert';

/** First problem with what was typed. */
export function firstFieldError(errors: FieldErrors<FieldValues>): string | null {
  for (const e of Object.values(errors)) {
    if (e && typeof e.message === 'string' && e.message) return e.message;
  }
  return null;
}

/**
 * The one message slot above a form's buttons: what to fix, a rule SimBox checked, or the API's refusal.
 * Only one shows at a time, so a form has at most one alert.
 */
export function FormMessage({
  problem,
  error,
  errorTitle = "Couldn't save",
}: {
  problem?: string | null;
  error?: ApiRequestError | null;
  errorTitle?: string;
}) {
  if (problem)
    return (
      <FormHelperText error role="alert" sx={{ m: 0, fontSize: 13.5, fontWeight: 600 }}>
        {problem}
      </FormHelperText>
    );
  if (error) return <ApiErrorAlert title={errorTitle} error={error} />;
  return null;
}
