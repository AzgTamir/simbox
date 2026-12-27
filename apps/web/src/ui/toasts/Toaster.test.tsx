import { StatusCodes } from 'http-status-codes';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiRequestError } from '../../api/api-error';
import { useFakeTimers } from '../../test/fakeTimers';
import { ToastProvider, useToast } from './ToastProvider';

function Buttons({ undo = jest.fn() }: { undo?: () => void }) {
  const toast = useToast();
  const error = new ApiRequestError({
    status: StatusCodes.UNPROCESSABLE_ENTITY,
    code: 'RULE_BLOCKED',
    message: 'U32 is taken.',
    requestId: 'r1',
    method: 'PATCH',
    path: '/x',
  });
  return (
    <>
      <button onClick={() => toast.showError("Couldn't move it", error)}>fail</button>
      <button onClick={() => toast.show('Moved.', { action: { label: 'Undo', run: undo } })}>ok</button>
    </>
  );
}

const open = (undo?: () => void) =>
  render(
    <ToastProvider>
      <Buttons undo={undo} />
    </ToastProvider>,
  );
const tick = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));

describe('Toaster', () => {
  beforeEach(() => void useFakeTimers({ advanceTimers: true }));

  it('dismisses an error toast by itself', async () => {
    open();
    await userEvent.click(screen.getByText('fail'));
    expect(screen.getByRole('alert')).toHaveTextContent('U32 is taken.');
    await tick(9_000);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await tick(2_000);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('waits while the pointer is on it, and counts only the time it was not held', async () => {
    open();
    await userEvent.click(screen.getByText('fail'));
    await tick(8_000);
    await userEvent.hover(screen.getByRole('alert'));
    await tick(60_000);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await userEvent.unhover(screen.getByRole('alert'));
    await tick(1_000);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await tick(1_500);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('waits while a button in it has focus', async () => {
    open();
    await userEvent.click(screen.getByText('fail'));
    act(() => screen.getByRole('button', { name: 'Details' }).focus());
    await tick(60_000);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('has a close button', async () => {
    open();
    await userEvent.click(screen.getByText('fail'));
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps Undo on screen long enough to press it', async () => {
    const undo = jest.fn();
    open(undo);
    await userEvent.click(screen.getByText('ok'));
    await tick(6_000);
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(undo).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
