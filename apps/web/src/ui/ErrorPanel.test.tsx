import { StatusCodes } from 'http-status-codes';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiRequestError } from '../api/api-error';
import { ToastProvider } from './toasts/ToastProvider';
import { ErrorPanel } from './ErrorPanel';

describe('ErrorPanel', () => {
  it('says what failed and offers Try again', async () => {
    const retry = jest.fn();
    const error = new ApiRequestError({
      status: StatusCodes.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL',
      message: 'Something went wrong on our side. Nothing was saved.',
      requestId: 'req-7',
      method: 'GET',
      path: '/api/hardware-models',
    });
    render(
      <ToastProvider>
        <ErrorPanel title="hardware models" error={error} onRetry={retry} />
      </ToastProvider>,
    );
    const panel = screen.getByRole('alert');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("Couldn't load hardware models");
    expect(panel).toHaveTextContent('Details for support');
    expect(panel).toHaveTextContent('req-7');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
