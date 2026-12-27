import { type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useReferenceQuery } from '../../api/reference.queries';
import { PageQuery } from '../../ui/PageQuery';
import { pageAt } from '../pages';

/** Pages draw once the lookups are in; if those fail, the page's error panel says so. */
export function ShellGate({ children }: { children: ReactNode }) {
  const page = pageAt(useLocation().pathname);
  const reference = useReferenceQuery();
  return (
    <PageQuery title={page.errorTitle} queries={[reference]}>
      {() => children}
    </PageQuery>
  );
}
