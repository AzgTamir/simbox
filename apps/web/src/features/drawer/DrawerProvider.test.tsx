import { ObjectKind } from '@simbox/contracts';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, useSearchParams } from 'react-router';
import { renderWithLab } from '../../test/renderWithLab';
import { DrawerProvider, useDrawer } from './DrawerProvider';

function Probe() {
  const { current, open } = useDrawer();
  const [, setParams] = useSearchParams();
  return (
    <>
      <p>{current ? `open: ${current.name}` : 'closed'}</p>
      <button onClick={() => open(ObjectKind.Device, 'd1', 'sim-1')}>Open</button>
      <button onClick={() => setParams({ face: 'rear' })}>Change filter</button>
      <Link to="/search">Other page</Link>
    </>
  );
}

describe('DrawerProvider', () => {
  const setup = () =>
    renderWithLab(
      <DrawerProvider>
        <Probe />
      </DrawerProvider>,
      { route: '/sites' },
    );

  it('closes when you go to another page', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByText('open: sim-1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Other page' }));
    expect(screen.getByText('closed')).toBeInTheDocument();
  });

  it('stays open when only the query string changes on the same page', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Change filter' }));
    expect(screen.getByText('open: sim-1')).toBeInTheDocument();
  });
});
