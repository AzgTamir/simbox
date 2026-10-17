import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { CheckboxField, NumberField, RadioField, SelectField, TextAreaField, TextField } from './fields';

type Values = { name: string; size: number; note: string; kind: string; full: boolean; mode: string };

function Form({ onValues }: { onValues: (v: Values) => void }) {
  const form = useForm<Values>({
    defaultValues: { name: '', size: 1, note: '', kind: 'a', full: true, mode: 'model' },
  });
  return (
    <form onSubmit={form.handleSubmit(onValues)}>
      <TextField label="Name" maxLength={10} {...form.register('name')} />
      <NumberField label="Size" min={1} {...form.register('size', { valueAsNumber: true })} />
      <TextAreaField label="Note" {...form.register('note')} />
      <SelectField label="Kind" {...form.register('kind')}>
        <option value="a">Alpha</option>
        <option value="b">Beta</option>
      </SelectField>
      <CheckboxField label="Full depth" checked={form.watch('full')} {...form.register('full')} />
      <RadioField label="A model" value="model" checked={form.watch('mode') === 'model'} {...form.register('mode')} />
      <RadioField
        label="Scratch"
        value="scratch"
        checked={form.watch('mode') === 'scratch'}
        {...form.register('mode')}
      />
      <button>go</button>
    </form>
  );
}

describe('fields', () => {
  it('name each control by its label, with a native select', () => {
    render(<Form onValues={vi.fn()} />);
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('maxlength', '10');
    expect(screen.getByRole('spinbutton', { name: 'Size' })).toHaveAttribute('min', '1');
    expect(screen.getByRole('textbox', { name: 'Note' }).tagName).toBe('TEXTAREA');
    const kind = screen.getByRole('combobox', { name: 'Kind' });
    expect(kind.tagName).toBe('SELECT');
    expect(screen.getByRole('checkbox', { name: 'Full depth' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'A model' })).toBeChecked();
  });

  it('hand what was typed, picked and ticked to React Hook Form', async () => {
    const onValues = vi.fn();
    render(<Form onValues={onValues} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'sim-1');
    await userEvent.clear(screen.getByRole('spinbutton', { name: 'Size' }));
    await userEvent.type(screen.getByRole('spinbutton', { name: 'Size' }), '4');
    await userEvent.type(screen.getByRole('textbox', { name: 'Note' }), 'hi');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Kind' }), 'b');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Full depth' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Scratch' }));
    expect(screen.getByRole('checkbox', { name: 'Full depth' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'A model' })).not.toBeChecked();
    await userEvent.click(screen.getByText('go'));
    expect(onValues).toHaveBeenCalledWith(
      { name: 'sim-1', size: 4, note: 'hi', kind: 'b', full: false, mode: 'scratch' },
      expect.anything(),
    );
  });

  it('hide a whole field, label included', () => {
    render(<TextField label="Ports" hidden />);
    expect(screen.queryByRole('textbox', { name: 'Ports' })).not.toBeInTheDocument();
  });
});
