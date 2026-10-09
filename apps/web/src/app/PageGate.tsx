import { Navigate } from 'react-router';
import { useLab } from '../capabilities/LabContext';
import { type PageDef } from './pages';
import { PAGE_COMPONENTS } from './pageComponents';

/** A page you can't use isn't in the menu, and its address goes to the dashboard. */
export function PageGate({ page }: { page: PageDef }) {
  const { caps } = useLab();
  if (page.show && !page.show(caps)) return <Navigate to="/dashboard" replace />;
  const Page = PAGE_COMPONENTS[page.key];
  return Page ? <Page /> : <Navigate to="/dashboard" replace />;
}
