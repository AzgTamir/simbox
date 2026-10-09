import { type Ref } from '@simbox/contracts';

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
    <fieldset>
      <legend>{legend}</legend>
      {list.map((x) => (
        <label key={x.id}>
          <input type="checkbox" checked={value.includes(x.id)} onChange={(e) => toggle(x.id, e.target.checked)} />{' '}
          {x.name}
        </label>
      ))}
    </fieldset>
  );
}
