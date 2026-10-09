import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { LabProvider } from '../../capabilities/LabContext';
import { Drawer } from '../../features/drawer/Drawer';
import { useDrawer } from '../../features/drawer/DrawerProvider';
import { ShellGate } from './ShellGate';
import { SideNav } from './SideNav';
import { TopBar } from './TopBar';
import { useNavCollapsed } from './useNavCollapsed';

/** Top bar, side menu, the workspace (the only part that scrolls) and the details drawer. */
export function AppShell() {
  const nav = useNavCollapsed();
  const drawer = useDrawer();
  const work = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  // Block body: newer browsers return a Promise from scrollTo, and an effect may only return a cleanup.
  useEffect(() => {
    work.current?.scrollTo?.({ top: 0 });
  }, [pathname]);
  return (
    <LabProvider>
      <div id="app" className={nav.collapsed ? 'nav-collapsed' : undefined}>
        <TopBar collapsed={nav.collapsed} onToggleNav={nav.toggle} />
        <div className={drawer.current ? 'shell has-drawer' : 'shell'}>
          <SideNav onNavigate={nav.collapseOnPhone} />
          <section id="work" ref={work}>
            <ShellGate>
              <Outlet />
            </ShellGate>
          </section>
          <Drawer />
        </div>
      </div>
    </LabProvider>
  );
}
