import { ToggleButton, ToggleButtonGroup } from '@mui/material';

/** A small segmented control: one choice out of a few. Each button says whether it is pressed. Picking the chosen one again still reports it
 * (the light / dark switch saves the choice that way). */
export function Seg<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string;
  value: T;
  choices: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <ToggleButtonGroup exclusive size="small" aria-label={label} value={value}>
      {choices.map((c) => (
        <ToggleButton key={c.value} value={c.value} onClick={() => onChange(c.value)}>
          {c.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
