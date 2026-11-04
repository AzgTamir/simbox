import { PAGE_COMPONENTS } from './pageComponents';
import { type PageDef } from './pages';

/**
 * The last gate before a page (the order, outside in):
 *   RequireAuth  no token: go to sign-in and come back
 *   SignedIn     state that lives only while signed in (the open drawer)
 *   AppShell     layout, error boundary, skeleton while a page's code downloads
 *   ShellGate    waits for the lookups, or shows why they failed
 *   PageGate     this one: draws the page
 */
export function PageGate({ page }: { page: PageDef }) {
  const Page = PAGE_COMPONENTS[page.key];
  return <Page />;
}
