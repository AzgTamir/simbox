import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { LabProvider } from '../../capabilities/LabContext';
import { Drawer } from '../../features/drawer/Drawer';
import { useDrawer } from '../../features/drawer/DrawerProvider';
import { ErrorBoundary } from '../../ui/ErrorBoundary';
import { Loading } from '../../ui/Loading';
import { pageAt } from '../pages';
import { ShellGate } from './ShellGate';
import { SideNav } from './SideNav';
import { TopBar } from './TopBar';
import { useNavCollapsed } from './useNavCollapsed';

/**
 * Top bar, side menu, the workspace (the only part that scrolls) and the details drawer.
 * Inside the workspace, outside in: the error boundary (a crashing page leaves the shell alone), the skeleton shown
 * while a page's code downloads, then the gate that waits for capabilities and lookups.
 */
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
          <SideNav onNavigate={nav.collapseOnPhone} collapsed={nav.collapsed} />
          <section id="work" ref={work}>
            <ErrorBoundary title={pageAt(pathname).errorTitle} resetKey={pathname}>
              <Suspense fallback={<Loading />}>
                <ShellGate>
                  <Outlet />
                </ShellGate>
              </Suspense>
            </ErrorBoundary>
          </section>
          <Drawer />
        </div>
      </div>
    </LabProvider>
  );
}
