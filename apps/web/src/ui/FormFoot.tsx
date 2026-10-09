import { type ReactNode } from 'react';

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
    <div className="form-foot">
      <button className="btn" type="button" onClick={onCancel}>
        Cancel
      </button>
      {children}
      {submitLabel && (
        <button className={danger ? 'btn danger' : 'btn primary'} type="submit" disabled={busy}>
          {submitLabel}
        </button>
      )}
    </div>
  );
}
