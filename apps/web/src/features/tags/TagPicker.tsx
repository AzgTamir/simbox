import { type KeyboardEvent, useState } from 'react';
import { useLab } from '../../capabilities/LabContext';
import { isNewTag, newTagName, valueForName } from './tagValues';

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
    <fieldset className="tag-picker">
      <legend>Tags</legend>
      <div className="tag-boxes">
        {boxes.map((b) => (
          <label key={b.value}>
            <input
              type="checkbox"
              checked={value.includes(b.value)}
              onChange={(e) => toggle(b.value, e.target.checked)}
            />{' '}
            {b.label}
            {b.isNew && <span className="chip new">new</span>}
          </label>
        ))}
      </div>
      <div className="tag-new">
        <input
          aria-label="New tag name"
          placeholder="New tag"
          maxLength={40}
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button className="btn sm" type="button" onClick={add}>
          Add tag
        </button>
      </div>
    </fieldset>
  );
}
