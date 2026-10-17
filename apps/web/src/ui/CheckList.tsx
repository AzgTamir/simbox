import { type Ref } from '@simbox/contracts';
import { CheckboxField, FieldGroup } from './fields';

/** A group of checkboxes over a lookup list, as a list of picked ids. */
export function CheckList({
  legend,
  list,
  value,
  onChange,
}: {
  legend: string;
  list: Ref[];
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const toggle = (id: string, on: boolean) => onChange(on ? [...value, id] : value.filter((x) => x !== id));
  return (
    <FieldGroup legend={legend}>
      {list.map((x) => (
        <CheckboxField
          key={x.id}
          label={x.name}
          checked={value.includes(x.id)}
          onChange={(e) => toggle(x.id, e.target.checked)}
        />
      ))}
    </FieldGroup>
  );
}
