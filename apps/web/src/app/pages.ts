import { type QueryClient } from '@tanstack/react-query';
import { type IconName } from '../ui/icons';

/** One entry per page: its menu item, what "Couldn't load …" says, and the queries the menu reloads. */
interface PageShape {
  key: string;
  path: string;
  label: string;
  icon: IconName;
  /** "Couldn't load {errorTitle}". */
  errorTitle: string;
  /** Query-key roots this page reads. A menu click resets them, so the page always loads fresh. */
  roots: readonly string[];
  /** The menu shows how many floating devices there are. */
  countsFloating?: boolean;
}

const PAGE_LIST = [
  {
    key: 'dashboard',
    path: '/dashboard',
    label: 'Dashboard',
    icon: 'dashboard',
    errorTitle: 'the dashboard',
    roots: ['dashboard'],
  },
  {
    key: 'sites',
    path: '/sites',
    label: 'Sites & racks',
    icon: 'rack',
    errorTitle: 'this site',
    roots: ['rooms', 'room-view', 'racks'],
  },
  {
    key: 'floating',
    path: '/floating',
    label: 'Floating devices',
    icon: 'floating',
    errorTitle: 'floating devices',
    roots: ['floating', 'hardware-models'],
    countsFloating: true,
  },
  {
    key: 'office-switches',
    path: '/office-switches',
    label: 'Office switches',
    icon: 'switch',
    errorTitle: 'office switches',
    roots: ['office-switches', 'hardware-models'],
  },
  {
    key: 'usb-switches',
    path: '/usb-switches',
    label: 'USB switches',
    icon: 'usb',
    errorTitle: 'USB switches',
    roots: ['usb-switches', 'usb-ports'],
  },
  {
    key: 'search',
    path: '/search',
    label: 'Search',
    icon: 'search',
    errorTitle: 'search',
    roots: ['search', 'rooms', 'hardware-models'],
  },
  {
    key: 'hardware-models',
    path: '/hardware-models',
    label: 'Hardware models',
    icon: 'layers',
    errorTitle: 'hardware models',
    roots: ['hardware-models'],
  },
] as const satisfies readonly PageShape[];

/** The keys above, as a type: `app/pageComponents.tsx` must have a component for every one. */
export type PageKey = (typeof PAGE_LIST)[number]['key'];

export interface PageDef extends PageShape {
  key: PageKey;
}

export const PAGES: readonly PageDef[] = PAGE_LIST;

export const pageAt = (pathname: string): PageDef =>
  PAGES.find((p) => pathname === p.path || pathname.startsWith(`${p.path}/`)) ?? PAGES[0];

export const pageByKey = (key: PageKey): PageDef => PAGES.find((p) => p.key === key) ?? PAGES[0];

/** Forget what a page showed, so opening it from the menu loads it again (or shows why it can't). */
export function resetPage(qc: QueryClient, page: PageDef): void {
  void qc.resetQueries({ predicate: (q) => page.roots.includes(String(q.queryKey[0])) });
}
