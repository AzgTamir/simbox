import { useCallback, useState } from 'react';
import { type ApiRequestError, toApiError } from '../api/api-error';

/** A rule the form checks before calling the API. Shown as the form's red line. */
export class FormProblem extends Error {}

/** An API call inside a form that needs its own heading, e.g. "Couldn't create the new tag". */
export class StepFailed extends Error {
  constructor(
    readonly title: string,
    readonly error: unknown,
  ) {
    super(title);
  }
}

/** Busy flag plus the one message a form shows: a problem to fix, or the API's refusal. */
export function useSubmit(defaultTitle = "Couldn't save") {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [error, setError] = useState<{ title: string; error: ApiRequestError } | null>(null);

  const run = useCallback(
    async (fn: () => Promise<void>) => {
      setBusy(true);
      setProblem(null);
      setError(null);
      try {
        await fn();
      } catch (e) {
        if (e instanceof FormProblem) setProblem(e.message);
        else if (e instanceof StepFailed) setError({ title: e.title, error: toApiError(e.error) });
        else setError({ title: defaultTitle, error: toApiError(e) });
      } finally {
        setBusy(false);
      }
    },
    [defaultTitle],
  );

  return { busy, problem, error, run, setProblem };
}
