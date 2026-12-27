import { AppBar, Avatar, Box, IconButton, Toolbar, Typography } from '@mui/material';
import { useMe } from '../../api/session.queries';
import { useSession } from '../../auth/SessionProvider';
import { Logo } from '../../brand/Logo';
import { PHONE } from '../../theme/theme';
import { Button } from '../../ui/Button';
import { initials } from '../../ui/format';
import { Icon } from '../../ui/icons';
import { SchemeSwitch } from './SchemeSwitch';

/** Who is signed in, by name only: roles never reach the browser. */
export function TopBar({ collapsed, onToggleNav }: { collapsed: boolean; onToggleNav: () => void }) {
  const me = useMe().data;
  const { signOut } = useSession();
  const toggleLabel = collapsed ? 'Expand menu' : 'Collapse menu';
  return (
    <AppBar
      component="header"
      className="topbar"
      position="static"
      elevation={0}
      sx={{
        flex: 'none',
        zIndex: 30,
        bgcolor: 'background.paper',
        color: 'text.primary',
        backgroundImage: 'none',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          minHeight: 'unset',
          flexWrap: 'wrap',
          gap: '10px 16px',
          px: 2,
          py: 1,
          pt: 'max(8px, env(safe-area-inset-top, 0px))',
          [PHONE]: { gap: '8px 10px' },
        }}
      >
        <IconButton
          id="nav-toggle"
          aria-controls="nav"
          aria-expanded={!collapsed}
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={onToggleNav}
        >
          <Icon name="menu" />
        </IconButton>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', mr: 'auto' }}>
          <Logo />
          <Typography component="b" sx={{ font: '700 24px/1 var(--f-display)', letterSpacing: '0.02em' }}>
            SimBox
          </Typography>
          <Typography
            component="span"
            color="text.secondary"
            sx={{ font: '500 12px/1 var(--f-mono)', [PHONE]: { display: 'none' } }}
          >
            Racks, ports and power
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
          <Avatar
            aria-hidden="true"
            sx={{
              width: 30,
              height: 30,
              font: '600 12px/1 var(--f-mono)',
              bgcolor: 'var(--accent-soft)',
              color: 'primary.main',
            }}
          >
            {me ? initials(me.displayName || me.userName) : ''}
          </Avatar>
          <Typography
            component="b"
            id="me-name"
            title={me?.displayName}
            noWrap
            sx={{ fontSize: 13.5, fontWeight: 600, minWidth: 0, [PHONE]: { display: 'none' } }}
          >
            {me?.userName}
          </Typography>
        </Box>
        <SchemeSwitch />
        <Button small onClick={signOut}>
          Sign out
        </Button>
      </Toolbar>
    </AppBar>
  );
}
