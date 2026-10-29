import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SessionProvider } from '../../auth/SessionProvider';
import { CAPS, FLOATING } from '../../test/fixtures';
import { renderWithLab } from '../../test/renderWithLab';
import { SideNav } from './SideNav';
import { TopBar } from './TopBar';
import { NAV_KEY, useNavCollapsed } from './useNavCollapsed';

const ROLE_NAMES = /\b(Viewer|Developer|Admin|SysAdmin)\b/;

function Bar() {
  const nav = useNavCollapsed();
  return <TopBar collapsed={nav.collapsed} onToggleNav={nav.toggle} />;
}

describe('TopBar', () => {
  it('shows who you are by user name, never a role', () => {
    renderWithLab(
      <SessionProvider>
        <Bar />
      </SessionProvider>,
    );
    expect(document.querySelector('#me-name')).toHaveTextContent('noa.s');
    expect(screen.getByRole('banner').textContent).not.toMatch(ROLE_NAMES);
  });

  it('folds the menu and remembers it', async () => {
    renderWithLab(
      <SessionProvider>
        <Bar />
      </SessionProvider>,
    );
    const toggle = screen.getByRole('button', { name: 'Collapse menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Expand menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(localStorage.getItem(NAV_KEY)).toBe('1');
  });
});

describe('SideNav', () => {
  it('lists only the pages you can use, and counts floating devices', () => {
    renderWithLab(<SideNav onNavigate={() => undefined} />, { floating: FLOATING });
    const nav = screen.getByRole('navigation', { name: 'SimBox' });
    const links = within(nav)
      .getAllByRole('link')
      .map((a) => a.getAttribute('aria-label'));
    expect(links).toEqual([
      'Dashboard',
      'Sites & racks',
      'Floating devices, 1',
      'Office switches',
      'Search',
      'Hardware models',
    ]);
  });

  it('shows Permissions and Admin only when the API says so', () => {
    renderWithLab(<SideNav onNavigate={() => undefined} />, {
      caps: { ...CAPS, accessProjectIds: ['p1'], labSetup: true },
    });
    expect(screen.getByRole('link', { name: 'Permissions' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument();
  });
});
