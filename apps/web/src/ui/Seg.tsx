/** A small segmented control: one choice out of a few. */
export function Seg<T extends string>({
  label,
  value,
  choices,
  onChange,
  pressed,
}: {
  label: string;
  value: T;
  choices: { value: T; label: string }[];
  onChange: (v: T) => void;
  /** Mark the chosen button with aria-pressed (toggle buttons) instead of only a style. */
  pressed?: boolean;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {choices.map((c) => (
        <button
          key={c.value}
          className={c.value === value ? 'seg-btn on' : 'seg-btn'}
          type="button"
          aria-pressed={pressed ? c.value === value : undefined}
          onClick={() => onChange(c.value)}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
