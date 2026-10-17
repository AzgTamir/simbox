import { type FormEventHandler, type ReactNode } from 'react';
import { type FieldErrors, type FieldValues } from 'react-hook-form';
import { AppDialog } from './AppDialog';
import { FormBody } from './layout';
import { FormFoot } from './FormFoot';
import { firstFieldError, FormMessage } from './FormMessage';
import { type useSubmit } from './useSubmit';

type SubmitState = Pick<ReturnType<typeof useSubmit>, 'busy' | 'problem' | 'error'>;

/** A form in a dialog: fields, then the one message slot, then Cancel and the action. */
export function DialogForm({
  title,
  onClose,
  onSubmit,
  submitLabel,
  danger,
  extraButtons,
  state,
  fieldErrors,
  children,
}: {
  title: string;
  onClose: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  submitLabel?: string;
  danger?: boolean;
  /** More submit buttons, e.g. the two ways to move an office switch. */
  extraButtons?: ReactNode;
  state: SubmitState;
  fieldErrors?: FieldErrors<FieldValues>;
  children: ReactNode;
}) {
  const problem = (fieldErrors && firstFieldError(fieldErrors)) ?? state.problem;
  return (
    <AppDialog title={title} onClose={onClose}>
      <FormBody noValidate onSubmit={onSubmit}>
        {children}
        <FormMessage problem={problem} error={state.error?.error} errorTitle={state.error?.title} />
        <FormFoot submitLabel={submitLabel} onCancel={onClose} busy={state.busy} danger={danger}>
          {extraButtons}
        </FormFoot>
      </FormBody>
    </AppDialog>
  );
}
