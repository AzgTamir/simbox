import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { ToastProvider } from './toasts/ToastProvider';
import { ErrorBoundary } from './ErrorBoundary';

function Bomb({ armed }: { armed: boolean }) {
  if (armed) throw new Error('boom');
  return <p>fine</p>;
}

function Harness() {
  const [armed, setArmed] = useState(true);
  const [key, setKey] = useState('/a');
  return (
    <ToastProvider>
      <button onClick={() => setArmed(false)}>fix</button>
      <button onClick={() => setKey('/b')}>go</button>
      <ErrorBoundary title="this site" resetKey={key}>
        <Bomb armed={armed} />
      </ErrorBoundary>
    </ToastProvider>
  );
}

describe('ErrorBoundary', () => {
  beforeEach(() => void jest.spyOn(console, 'error').mockImplementation(() => undefined));

  it('shows the error panel instead of a blank page, and Try again draws it again', async () => {
    render(<Harness />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent("Couldn't load this site");
    await userEvent.click(screen.getByText('fix'));
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('fine')).toBeInTheDocument();
  });

  it('tries again by itself when the route changes', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByText('fix'));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await userEvent.click(screen.getByText('go'));
    expect(screen.getByText('fine')).toBeInTheDocument();
  });
});
