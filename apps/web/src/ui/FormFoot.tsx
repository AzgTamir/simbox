import { type ReactNode } from 'react';
import { FormActions } from './layout';
import { Button } from './Button';

/** Cancel on the left, the form's one action on the right. Extra submit buttons go in `children`. */
export function FormFoot({
  submitLabel,
  onCancel,
  busy,
  danger,
  children,
}: {
  submitLabel?: string;
  onCancel: () => void;
  busy?: boolean;
  danger?: boolean;
  children?: ReactNode;
}) {
  return (
    <FormActions>
      <Button onClick={onCancel}>Cancel</Button>
      {children}
      {submitLabel && (
        <Button primary={!danger} danger={danger} type="submit" disabled={busy}>
          {submitLabel}
        </Button>
      )}
    </FormActions>
  );
}
