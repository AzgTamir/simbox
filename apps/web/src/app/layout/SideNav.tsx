import { useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router';
import { useCapabilitiesQuery } from '../../api/capabilities.api';
import { useFloating } from '../../api/devices.api';
import { Icon } from '../../ui/icons';
import { PAGES, resetPage } from '../pages';

/** The menu. A click always loads that page fresh, even the page you're on. */
export function SideNav({ onNavigate }: { onNavigate: () => void }) {
  const qc = useQueryClient();
  const caps = useCapabilitiesQuery().data;
  const floating = useFloating().data;
  const { pathname } = useLocation();
  const pages = PAGES.filter((p) => !p.show || (caps && p.show(caps)));

  return (
    <nav id="nav" aria-label="SimBox">
      <ul className="nav-list">
        {pages.map((p) => {
          const on = pathname === p.path || pathname.startsWith(`${p.path}/`);
          const count = p.countsFloating ? (floating?.length ?? 0) : 0;
          return (
            <li key={p.key}>
              <Link
                to={p.path}
                className={on ? 'nav-btn on' : 'nav-btn'}
                aria-current={on ? 'page' : undefined}
                aria-label={count ? `${p.label}, ${count}` : p.label}
                title={p.label}
                onClick={() => {
                  resetPage(qc, p);
                  onNavigate();
                }}
              >
                <Icon name={p.icon} />
                <span className="nav-label">{p.label}</span>
                {count > 0 && <span className="count">{count}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
