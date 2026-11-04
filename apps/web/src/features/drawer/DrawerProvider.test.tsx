import { ObjectKind } from '@simbox/contracts';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, useLocation, useSearchParams } from 'react-router';
import { renderWithLab } from '../../test/renderWithLab';
import { keepOpenItem } from './itemParam';
import { DrawerProvider, useDrawer } from './DrawerProvider';

function Probe() {
  const { current, open, close } = useDrawer();
  const [, setParams] = useSearchParams();
  const { pathname, search } = useLocation();
  return (
    <>
      <p>{current ? `open: ${current.kind}/${current.id}` : 'closed'}</p>
      <p data-testid="url">{pathname + search}</p>
      <button onClick={() => open(ObjectKind.Device, 'd1', 'sim-1')}>Open</button>
      <button onClick={close}>Close</button>
      <button onClick={() => setParams((previous) => keepOpenItem({ face: 'rear' }, previous))}>Change face</button>
      <Link to="/search">Other page</Link>
    </>
  );
}

describe('DrawerProvider', () => {
  const setup = (route = '/sites') =>
    renderWithLab(
      <DrawerProvider>
        <Probe />
      </DrawerProvider>,
      { route },
    );

  it('puts the open item in the address, and removes it on close', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByTestId('url')).toHaveTextContent('/sites?item=device%3Ad1');
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.getByTestId('url')).toHaveTextContent(/^\/sites$/);
    expect(screen.getByText('closed')).toBeInTheDocument();
  });

  it('opens the item named by a shared link', () => {
    setup('/sites?site=s1&item=device:d9');
    expect(screen.getByText('open: device/d9')).toBeInTheDocument();
  });

  it('ignores an item it does not know', () => {
    setup('/sites?item=toaster:d9');
    expect(screen.getByText('closed')).toBeInTheDocument();
  });

  it('closes when you go to another page', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('link', { name: 'Other page' }));
    expect(screen.getByText('closed')).toBeInTheDocument();
  });

  it('stays open when a page changes its own parameters', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Change face' }));
    expect(screen.getByText('open: device/d1')).toBeInTheDocument();
    expect(screen.getByTestId('url')).toHaveTextContent('face=rear');
  });
});
