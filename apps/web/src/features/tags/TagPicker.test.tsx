import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { renderWithLab } from '../../test/renderWithLab';
import { TagPicker } from './TagPicker';
import { resolveTags } from './tagValues';

function Picker({ onValue }: { onValue: (v: string[]) => void }) {
  const [value, setValue] = useState<string[]>(['t1']);
  return (
    <TagPicker
      value={value}
      onChange={(v) => {
        setValue(v);
        onValue(v);
      }}
    />
  );
}

describe('TagPicker', () => {
  it('ticks existing tags and adds new ones', async () => {
    const onValue = vi.fn();
    renderWithLab(<Picker onValue={onValue} />);
    expect(screen.getByRole('checkbox', { name: /gpu/ })).toBeChecked();

    await userEvent.type(screen.getByLabelText('New tag name'), 'rack-ready');
    await userEvent.click(screen.getByRole('button', { name: 'Add tag' }));
    expect(screen.getByRole('checkbox', { name: /rack-ready/ })).toBeChecked();
    expect(screen.getByText('new')).toBeInTheDocument();
    expect(onValue).toHaveBeenLastCalledWith(['t1', 'new:rack-ready']);

    // Typing a tag that exists picks it instead of making a copy. Enter adds too.
    await userEvent.type(screen.getByLabelText('New tag name'), 'LOANER{Enter}');
    expect(onValue).toHaveBeenLastCalledWith(['t1', 'new:rack-ready', 't2']);
    expect(screen.getByLabelText('New tag name')).toHaveValue('');
  });
});

describe('resolveTags', () => {
  it('creates new tags once and returns ids', async () => {
    const create = vi.fn(async (name: string) => ({ id: `id-${name}`, name }));
    const tags = [{ id: 't1', name: 'gpu' }];
    await expect(resolveTags(['t1', 'new:rack-ready', 'new:GPU', 't1'], tags, create)).resolves.toEqual([
      't1',
      'id-rack-ready',
    ]);
    expect(create).toHaveBeenCalledTimes(1);
  });
});
