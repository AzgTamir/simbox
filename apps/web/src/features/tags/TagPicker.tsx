import { Chip, FormGroup, FormLabel, OutlinedInput, Stack } from '@mui/material';
import { type KeyboardEvent, useState } from 'react';
import { useLab } from '../../capabilities/LabContext';
import { isNewTag, newTagName, valueForName } from './tagValues';
import { Button } from '../../ui/Button';
import { CheckboxField } from '../../ui/fields';

/**
 * Pick tags, or type a new one and press "Add tag" (or Enter). New tags are created when the form saves.
 * `value` holds tag ids and `new:<name>` entries.
 */
export function TagPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const { ref } = useLab();
  const [draft, setDraft] = useState('');
  /** New tags typed here stay listed even when unticked. */
  const [added, setAdded] = useState<string[]>(() => value.filter(isNewTag));
  const boxes = [
    ...ref.tags.map((t) => ({ value: t.id, label: t.name, isNew: false })),
    ...added.map((v) => ({ value: v, label: newTagName(v), isNew: true })),
  ];
  const toggle = (v: string, on: boolean) => onChange(on ? [...value, v] : value.filter((x) => x !== v));

  const add = () => {
    const name = draft.trim();
    if (!name) return;
    const v = valueForName(ref.tags, name);
    const known = boxes.find((b) => b.value.toLowerCase() === v.toLowerCase());
    if (!known) setAdded((list) => [...list, v]);
    const picked = known?.value ?? v;
    if (!value.includes(picked)) onChange([...value, picked]);
    setDraft('');
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      add();
    }
  };

  return (
    <Stack
      component="fieldset"
      gap={1}
      sx={{ border: 1, borderColor: 'divider', borderRadius: 1, m: 0, px: 1.25, py: 1 }}
    >
      <FormLabel component="legend" sx={{ fontSize: 12, px: 0.5 }}>
        Tags
      </FormLabel>
      <FormGroup row sx={{ columnGap: 1.75 }}>
        {boxes.map((b) => (
          <CheckboxField
            key={b.value}
            label={
              <>
                {b.label}
                {b.isNew && <Chip label="new" size="small" color="secondary" variant="outlined" sx={{ ml: 0.75 }} />}
              </>
            }
            checked={value.includes(b.value)}
            onChange={(e) => toggle(b.value, e.target.checked)}
          />
        ))}
      </FormGroup>
      <Stack direction="row" gap={1} alignItems="center">
        <OutlinedInput
          size="small"
          sx={{ flex: 1, minWidth: 0 }}
          placeholder="New tag"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          slotProps={{ input: { 'aria-label': 'New tag name', maxLength: 40, autoComplete: 'off' } }}
        />
        <Button small onClick={add}>
          Add tag
        </Button>
      </Stack>
    </Stack>
  );
}
