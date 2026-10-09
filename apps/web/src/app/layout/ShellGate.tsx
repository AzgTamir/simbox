import { type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useCapabilitiesQuery } from '../../api/capabilities.api';
import { useReferenceQuery } from '../../api/reference.api';
import { PageQuery } from '../../ui/PageQuery';
import { pageAt } from '../pages';

/** Pages draw once capabilities and lookups are in. If those fail, the page's error panel says so. */
export function ShellGate({ children }: { children: ReactNode }) {
  const page = pageAt(useLocation().pathname);
  const caps = useCapabilitiesQuery();
  const ref = useReferenceQuery();
  return (
    <PageQuery title={page.errorTitle} queries={[caps, ref]}>
      {() => children}
    </PageQuery>
  );
}
