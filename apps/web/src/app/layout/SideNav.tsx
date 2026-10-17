import { Badge, Chip, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router';
import { useCapabilitiesQuery } from '../../api/capabilities.queries';
import { useFloating } from '../../api/devices.queries';
import { Icon } from '../../ui/icons';
import { PAGES, resetPage } from '../pages';

/** The menu. A click always loads that page fresh, even the page you're on. Folded, it shows icons only. */
export function SideNav({ onNavigate, collapsed = false }: { onNavigate: () => void; collapsed?: boolean }) {
  const qc = useQueryClient();
  const caps = useCapabilitiesQuery().data;
  const floating = useFloating().data;
  const { pathname } = useLocation();
  const pages = PAGES.filter((p) => !p.show || (caps && p.show(caps)));

  return (
    <nav id="nav" aria-label="SimBox">
      <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {pages.map((p) => {
          const on = pathname === p.path || pathname.startsWith(`${p.path}/`);
          const count = p.countsFloating ? (floating?.length ?? 0) : 0;
          return (
            <ListItem key={p.key} disablePadding>
              <ListItemButton
                component={Link}
                to={p.path}
                selected={on}
                aria-current={on ? 'page' : undefined}
                aria-label={count ? `${p.label}, ${count}` : p.label}
                title={p.label}
                onClick={() => {
                  resetPage(qc, p);
                  onNavigate();
                }}
                sx={{ gap: '11px', justifyContent: collapsed ? 'center' : undefined, px: collapsed ? 0 : 1.5 }}
              >
                <ListItemIcon sx={{ minWidth: 0, color: on ? 'primary.main' : 'inherit' }}>
                  <Badge badgeContent={collapsed ? count : 0} color="secondary" max={999}>
                    <Icon name={p.icon} />
                  </Badge>
                </ListItemIcon>
                <ListItemText
                  primary={p.label}
                  slotProps={{
                    primary: { className: 'nav-label', noWrap: true, fontSize: 'inherit', fontWeight: 'inherit' },
                  }}
                  sx={{ m: 0, display: collapsed ? 'none' : undefined }}
                />
                {count > 0 && !collapsed && <Chip size="small" label={count} />}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </nav>
  );
}
