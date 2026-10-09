import { useMe } from '../../api/session.api';
import { useSession } from '../../auth/SessionProvider';
import { Logo } from '../../brand/Logo';
import { initials } from '../../ui/format';
import { Icon } from '../../ui/icons';
import { SchemeSwitch } from './SchemeSwitch';

/** Who is signed in, by name only. Never roles. */
export function TopBar({ collapsed, onToggleNav }: { collapsed: boolean; onToggleNav: () => void }) {
  const me = useMe().data;
  const { signOut } = useSession();
  const toggleLabel = collapsed ? 'Expand menu' : 'Collapse menu';
  return (
    <header className="topbar">
      <button
        className="icon-btn"
        id="nav-toggle"
        type="button"
        aria-controls="nav"
        aria-expanded={!collapsed}
        aria-label={toggleLabel}
        title={toggleLabel}
        onClick={onToggleNav}
      >
        <Icon name="menu" />
      </button>
      <div className="brand">
        <Logo />
        <b>SimBox</b>
        <span>Racks, ports and power</span>
      </div>
      <div className="who">
        <span className="avatar" aria-hidden="true">
          {me ? initials(me.displayName || me.userName) : ''}
        </span>
        <b className="me" id="me-name" title={me?.displayName}>
          {me?.userName}
        </b>
      </div>
      <SchemeSwitch />
      <button className="btn sm" type="button" onClick={signOut}>
        Sign out
      </button>
    </header>
  );
}
