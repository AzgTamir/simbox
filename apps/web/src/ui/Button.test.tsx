import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';
import { Seg } from './Seg';

describe('Button', () => {
  it('is a plain button by name, and never submits a form unless asked', async () => {
    const onClick = jest.fn();
    const onSubmit = jest.fn((e: { preventDefault: () => void }) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button onClick={onClick}>Cancel</Button>
        <Button primary type="submit">
          Save
        </Button>
      </form>,
    );
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveAttribute('type', 'button');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('can be disabled', () => {
    render(<Button disabled>Delete</Button>);
    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });
});

describe('Seg', () => {
  const choices = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  it('is a labelled group whose buttons say which one is pressed', async () => {
    const onChange = jest.fn();
    render(<Seg label="Light or dark" value="light" choices={choices} onChange={onChange} />);
    expect(screen.getByRole('group', { name: 'Light or dark' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Light' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Dark' }));
    expect(onChange).toHaveBeenCalledWith('dark');
  });

  it('still reports a click on the choice that is already picked', async () => {
    const onChange = jest.fn();
    render(<Seg label="Light or dark" value="light" choices={choices} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Light' }));
    expect(onChange).toHaveBeenCalledWith('light');
  });
});
