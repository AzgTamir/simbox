import { Navigate } from 'react-router';
import { useLab } from '../capabilities/LabContext';
import { PAGE_COMPONENTS } from './pageComponents';
import { type PageDef } from './pages';

/**
 * The last gate before a page (the order, outside in):
 *   RequireAuth  no token: go to sign-in and come back
 *   SignedIn     state that lives only while signed in (drawer, carry tray)
 *   AppShell     layout, error boundary, skeleton while a page's code downloads
 *   ShellGate    waits for capabilities and lookups, or shows why they failed
 *   PageGate     this one: a page you can't use goes to the dashboard
 */
export function PageGate({ page }: { page: PageDef }) {
  const { caps } = useLab();
  if (page.show && !page.show(caps)) return <Navigate to="/dashboard" replace />;
  const Page = PAGE_COMPONENTS[page.key];
  return <Page />;
}
