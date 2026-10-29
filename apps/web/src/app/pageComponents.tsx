import { type ComponentType } from 'react';
import { lazyPageReloadingOnFailure } from './lazyPageReloadingOnFailure';
import { type PageKey } from './pages';

/** Each page is its own chunk: it downloads when the page is first opened (AppShell shows a skeleton meanwhile). */
const page = lazyPageReloadingOnFailure;

/**
 * What each menu entry in pages.ts draws. Add a page: one entry there, one here.
 * Typed by `PageKey`, so a page without a component (or a component without a page) doesn't compile.
 */
export const PAGE_COMPONENTS: Record<PageKey, ComponentType> = {
  dashboard: page(() => import('../features/dashboard/DashboardPage'), 'DashboardPage'),
  sites: page(() => import('../features/sites/SitesPage'), 'SitesPage'),
  floating: page(() => import('../features/floating/FloatingPage'), 'FloatingPage'),
  'office-switches': page(() => import('../features/office/OfficeSwitchesPage'), 'OfficeSwitchesPage'),
  search: page(() => import('../features/search/SearchPage'), 'SearchPage'),
  'hardware-models': page(() => import('../features/hardware-models/HardwareModelsPage'), 'HardwareModelsPage'),
  permissions: page(() => import('../features/permissions/PermissionsPage'), 'PermissionsPage'),
  admin: page(() => import('../features/admin/AdminPage'), 'AdminPage'),
};
