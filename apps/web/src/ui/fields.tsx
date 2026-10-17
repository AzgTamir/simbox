import {
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  NativeSelect,
  OutlinedInput,
  Radio,
} from '@mui/material';
import { type ComponentProps, type ReactNode, useId } from 'react';
import { PHONE } from '../theme/theme';

/** Label above (not around) the control, so its accessible name is exactly the label. */
function Field({ label, children, hidden }: { label: string; hidden?: boolean; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <FormControl size="small" fullWidth hidden={hidden} sx={{ gap: '4px', minWidth: 0 }}>
      <FormLabel htmlFor={id} sx={{ fontSize: 13 }}>
        {label}
      </FormLabel>
      {children(id)}
    </FormControl>
  );
}

type Labelled<T extends 'input' | 'select' | 'textarea'> = ComponentProps<T> & { label: string; hidden?: boolean };

/**
 * MUI's inputs chain their own onChange, so the `onChange` that React Hook Form's `register()` hands over goes on
 * the MUI component itself. Every other native attribute (maxLength, min, name, value, ...) goes to the real element.
 */
const input = (props: object) => ({ input: props });

export function TextField({ label, hidden, ref, onChange, onBlur, ...attributes }: Labelled<'input'>) {
  return (
    <Field label={label} hidden={hidden}>
      {(id) => (
        <OutlinedInput
          id={id}
          fullWidth
          inputRef={ref}
          onChange={onChange}
          onBlur={onBlur}
          slotProps={input({ autoComplete: 'off', ...attributes })}
          disabled={attributes.disabled}
        />
      )}
    </Field>
  );
}

export function NumberField({ label, hidden, ref, onChange, onBlur, ...attributes }: Labelled<'input'>) {
  return (
    <Field label={label} hidden={hidden}>
      {(id) => (
        <OutlinedInput
          id={id}
          fullWidth
          inputRef={ref}
          onChange={onChange}
          onBlur={onBlur}
          slotProps={input({ type: 'number', inputMode: 'numeric', ...attributes })}
          disabled={attributes.disabled}
        />
      )}
    </Field>
  );
}

export function TextAreaField({ label, hidden, ref, onChange, onBlur, ...attributes }: Labelled<'textarea'>) {
  return (
    <Field label={label} hidden={hidden}>
      {(id) => (
        <OutlinedInput
          id={id}
          fullWidth
          multiline
          rows={2}
          inputRef={ref}
          onChange={onChange}
          onBlur={onBlur}
          slotProps={input(attributes)}
          disabled={attributes.disabled}
        />
      )}
    </Field>
  );
}

/** Native select: works with the keyboard, screen readers and tests out of the box. */
export function SelectField({ label, hidden, children, ref, onChange, ...attributes }: Labelled<'select'>) {
  return (
    <Field label={label} hidden={hidden}>
      {(id) => (
        <NativeSelect
          input={<OutlinedInput />}
          inputRef={ref}
          onChange={onChange}
          inputProps={{ id, ...attributes }}
          disabled={attributes.disabled}
        >
          {children}
        </NativeSelect>
      )}
    </Field>
  );
}

/**
 * One tick box with its label around it, so the label is its accessible name. `checked` goes on the MUI box itself:
 * it draws the tick from that, not from the real input.
 */
export function CheckboxField({
  label,
  ref,
  onChange,
  checked,
  defaultChecked,
  ...attributes
}: ComponentProps<'input'> & { label: ReactNode }) {
  return (
    <FormControlLabel
      label={label}
      disabled={attributes.disabled}
      control={
        <Checkbox
          size="small"
          inputRef={ref}
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={onChange}
          slotProps={input(attributes)}
        />
      }
    />
  );
}

/** One radio button with its label around it. */
export function RadioField({
  label,
  ref,
  onChange,
  checked,
  defaultChecked,
  ...attributes
}: ComponentProps<'input'> & { label: ReactNode }) {
  return (
    <FormControlLabel
      label={label}
      disabled={attributes.disabled}
      control={
        <Radio
          size="small"
          inputRef={ref}
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={onChange}
          slotProps={input({ ...attributes, type: 'radio' })}
        />
      }
    />
  );
}

/** A bordered group of tick boxes or radio buttons under a legend. */
export function FieldGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <FormControl component="fieldset" sx={{ border: 1, borderColor: 'divider', borderRadius: 1, px: 1.25, py: 1 }}>
      <FormLabel component="legend" sx={{ fontSize: 12, px: 0.5 }}>
        {legend}
      </FormLabel>
      <FormGroup row sx={{ columnGap: 1.75 }}>
        {children}
      </FormGroup>
    </FormControl>
  );
}

/** Two fields side by side; one under the other on phones. */
export function FieldRow({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        gap: '10px',
        [PHONE]: { gridTemplateColumns: 'minmax(0, 1fr)' },
      }}
    >
      {children}
    </Box>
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
