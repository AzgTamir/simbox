import { type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useReferenceQuery } from '../../api/reference.queries';
import { PageQuery } from '../../ui/PageQuery';
import { pageAt } from '../pages';

/** Pages draw once the lookups are in. If those fail, the page's error panel says so. (Chain: see PageGate.) */
export function ShellGate({ children }: { children: ReactNode }) {
  const page = pageAt(useLocation().pathname);
  const ref = useReferenceQuery();
  return (
    <PageQuery title={page.errorTitle} queries={[ref]}>
      {() => children}
    </PageQuery>
  );
}
