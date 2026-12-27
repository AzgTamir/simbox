import { StatusCodes } from 'http-status-codes';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { createQueryClient } from '../app/queryClient';
import { SchemeProvider } from '../theme/SchemeProvider';
import { ToastProvider } from '../ui/toasts/ToastProvider';
import { json, stubFetch } from '../test/fetchStubs';
import { LoginPage } from './LoginPage';
import { SessionProvider } from './SessionProvider';
import { getToken } from './token';

function renderLogin(state?: unknown) {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <SchemeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[{ pathname: '/login', state }]}>
            <SessionProvider>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/dashboard" element={<h1>Dashboard</h1>} />
                <Route path="/search" element={<h1>Search</h1>} />
              </Routes>
            </SessionProvider>
          </MemoryRouter>
        </ToastProvider>
      </SchemeProvider>
    </QueryClientProvider>,
  );
}

describe('LoginPage', () => {
  it('asks for the username first', async () => {
    renderLogin();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your username.');
  });

  it('asks for the password when only the username is given, and sends nothing', async () => {
    const calls = stubFetch();
    renderLogin();
    await userEvent.type(screen.getByLabelText('Username'), '  noa.s  ');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your password.');
    expect(calls).toHaveLength(0);
  });

  it('treats a username of only spaces as missing', async () => {
    renderLogin();
    await userEvent.type(screen.getByLabelText('Username'), '   ');
    await userEvent.type(screen.getByLabelText('Password'), 'pw');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your username.');
  });

  it('shows a wrong password in one alert, with details for support', async () => {
    stubFetch(
      json(StatusCodes.UNAUTHORIZED, {
        code: 'BAD_CREDENTIALS',
        message: 'Wrong username or password.',
        requestId: 'r1',
      }),
    );
    renderLogin();
    await userEvent.type(screen.getByLabelText('Username'), 'noa.s');
    await userEvent.type(screen.getByLabelText('Password'), 'nope');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    const alerts = await screen.findAllByRole('alert');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toHaveTextContent('Wrong username or password.');
    expect(alerts[0]).toHaveTextContent('Details for support');
    expect(screen.queryByText(/session ended/i)).not.toBeInTheDocument();
  });

  it('signs in and goes back to where you were', async () => {
    stubFetch(json(StatusCodes.OK, { token: 'jwt', expiresAt: null }));
    renderLogin({ from: '/search', notice: 'Your session ended. Sign in again.' });
    expect(screen.getByText('Your session ended. Sign in again.')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Username'), 'noa.s');
    await userEvent.type(screen.getByLabelText('Password'), 'pw');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('heading', { name: 'Search' })).toBeInTheDocument();
    expect(getToken()).toBe('jwt');
  });
});
