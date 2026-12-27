import { type QueryClient } from '@tanstack/react-query';
import { type QueryRoot, ROOT } from '../api/keys';
import { type IconName } from '../ui/icons';

interface PageShape {
  key: string;
  path: string;
  label: string;
  icon: IconName;
  /** As in "Couldn't load {errorTitle}". */
  errorTitle: string;
  /** Query roots this page reads. Opening the page from the menu resets them. */
  roots: readonly QueryRoot[];
  /** The menu entry shows how many floating devices there are. */
  countsFloating?: boolean;
}

const PAGE_LIST = [
  {
    key: 'dashboard',
    path: '/dashboard',
    label: 'Dashboard',
    icon: 'dashboard',
    errorTitle: 'the dashboard',
    roots: [ROOT.dashboard],
  },
  {
    key: 'sites',
    path: '/sites',
    label: 'Sites & racks',
    icon: 'rack',
    errorTitle: 'this site',
    roots: [ROOT.rooms, ROOT.roomView],
  },
  {
    key: 'floating',
    path: '/floating',
    label: 'Floating devices',
    icon: 'floating',
    errorTitle: 'floating devices',
    roots: [ROOT.floating, ROOT.hardwareModels],
    countsFloating: true,
  },
  {
    key: 'office-switches',
    path: '/office-switches',
    label: 'Office switches',
    icon: 'switch',
    errorTitle: 'office switches',
    roots: [ROOT.officeSwitches, ROOT.hardwareModels],
  },
  {
    key: 'usb-switches',
    path: '/usb-switches',
    label: 'USB switches',
    icon: 'usb',
    errorTitle: 'USB switches',
    roots: [ROOT.usbSwitches, ROOT.usbPorts],
  },
  {
    key: 'search',
    path: '/search',
    label: 'Search',
    icon: 'search',
    errorTitle: 'search',
    roots: [ROOT.search, ROOT.rooms, ROOT.hardwareModels],
  },
  {
    key: 'hardware-models',
    path: '/hardware-models',
    label: 'Hardware models',
    icon: 'layers',
    errorTitle: 'hardware models',
    roots: [ROOT.hardwareModels],
  },
] as const satisfies readonly PageShape[];

export type PageKey = (typeof PAGE_LIST)[number]['key'];

export interface PageDef extends PageShape {
  key: PageKey;
}

export const PAGES: readonly PageDef[] = PAGE_LIST;

/** The page itself or anything below it ("/sites" and "/sites/x", not "/sitesx"). */
export const isOnPage = (pathname: string, page: PageDef): boolean =>
  pathname === page.path || pathname.startsWith(`${page.path}/`);

export const pageAt = (pathname: string): PageDef => PAGES.find((p) => isOnPage(pathname, p)) ?? PAGES[0];

export function resetPage(qc: QueryClient, page: PageDef): void {
  const roots: readonly string[] = page.roots;
  void qc.resetQueries({ predicate: (q) => roots.includes(String(q.queryKey[0])) });
}
