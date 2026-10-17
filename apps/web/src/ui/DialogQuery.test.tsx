import { type UseQueryResult } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DialogQuery } from './DialogQuery';
import { AppDialog } from './AppDialog';
import { ToastProvider } from './toasts/ToastProvider';

const q = (over: Partial<UseQueryResult<unknown>>) =>
  ({ data: undefined, isError: false, error: null, ...over }) as UseQueryResult<unknown>;

function TypedInDialog() {
  return (
    <AppDialog title="Move" onClose={() => undefined}>
      <input aria-label="typed" defaultValue="my input" />
    </AppDialog>
  );
}

const show = (queries: UseQueryResult<unknown>[]) =>
  render(
    <ToastProvider>
      <DialogQuery title="Move" onClose={() => undefined} queries={queries} what="the racks">
        {() => <TypedInDialog />}
      </DialogQuery>
    </ToastProvider>,
  );

describe('DialogQuery', () => {
  it('shows a skeleton until every query has data', () => {
    show([q({ data: 1 }), q({})]);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByLabelText('typed')).not.toBeInTheDocument();
  });

  it('shows why a load with nothing to show failed', () => {
    show([q({ data: 1 }), q({ isError: true, error: new Error('down') })]);
    expect(screen.getByText("Couldn't load the racks")).toBeInTheDocument();
    expect(screen.queryByLabelText('typed')).not.toBeInTheDocument();
  });

  it('keeps the open form when a background refetch fails (the old data is still there)', () => {
    show([q({ data: 1, isError: true, error: new Error('down') }), q({ data: 2 })]);
    expect(screen.getByLabelText('typed')).toHaveValue('my input');
    expect(screen.queryByText("Couldn't load the racks")).not.toBeInTheDocument();
  });

  it('shows the refresh-failed notice inside the dialog and leaves what was typed alone', async () => {
    const failedRefresh = q({
      data: 1,
      isError: true,
      isFetching: false,
      dataUpdatedAt: Date.now(),
      errorUpdatedAt: Date.now(),
    });
    const view = show([failedRefresh]);
    await userEvent.type(screen.getByLabelText('typed'), ' plus more');
    expect(screen.getByRole('dialog')).toHaveTextContent("Couldn't refresh this.");

    view.rerender(
      <ToastProvider>
        <DialogQuery title="Move" onClose={() => undefined} queries={[q({ data: 2 })]} what="the racks">
          {() => <TypedInDialog />}
        </DialogQuery>
      </ToastProvider>,
    );
    expect(screen.getByLabelText('typed')).toHaveValue('my input plus more');
    expect(screen.queryByText(/refresh this/)).not.toBeInTheDocument();
  });
});
