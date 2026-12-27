import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Drawer } from '../../features/drawer/Drawer';
import { useDrawer } from '../../features/drawer/DrawerProvider';
import { LabProvider } from '../../lab/LabContext';
import { ErrorBoundary } from '../../ui/ErrorBoundary';
import { Loading } from '../../ui/Loading';
import { resetFailedPages } from '../failedLazyPages';
import { pageAt } from '../pages';
import { ShellGate } from './ShellGate';
import { SideNav } from './SideNav';
import { TopBar } from './TopBar';
import { useNavCollapsed } from './useNavCollapsed';

export function AppShell() {
  const nav = useNavCollapsed();
  const drawer = useDrawer();
  const work = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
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
            <ErrorBoundary title={pageAt(pathname).errorTitle} resetKey={pathname} onReset={resetFailedPages}>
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
