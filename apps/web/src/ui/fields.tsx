import { type ComponentProps, type ReactNode, useId } from 'react';

/** Label beside (not around) the control, so its accessible name is exactly the label. */
function Field({ label, children, hidden }: { label: string; hidden?: boolean; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="field" hidden={hidden}>
      <label htmlFor={id}>{label}</label>
      {children(id)}
    </div>
  );
}

type Labelled<T extends 'input' | 'select' | 'textarea'> = ComponentProps<T> & { label: string; hidden?: boolean };

export function TextField({ label, hidden, ...input }: Labelled<'input'>) {
  return (
    <Field label={label} hidden={hidden}>
      {(id) => <input id={id} autoComplete="off" {...input} />}
    </Field>
  );
}

export function NumberField({ label, hidden, ...input }: Labelled<'input'>) {
  return (
    <Field label={label} hidden={hidden}>
      {(id) => <input id={id} type="number" inputMode="numeric" {...input} />}
    </Field>
  );
}

export function TextAreaField({ label, hidden, ...area }: Labelled<'textarea'>) {
  return (
    <Field label={label} hidden={hidden}>
      {(id) => <textarea id={id} rows={2} {...area} />}
    </Field>
  );
}

/** Native select: works with the keyboard, screen readers and tests out of the box. */
export function SelectField({ label, hidden, children, ...select }: Labelled<'select'>) {
  return (
    <Field label={label} hidden={hidden}>
      {(id) => (
        <select id={id} {...select}>
          {children}
        </select>
      )}
    </Field>
  );
}

export interface Option {
  value: string;
  label: string;
}

export const options = (list: Option[]) =>
  list.map((o) => (
    <option key={o.value} value={o.value}>
      {o.label}
    </option>
  ));
