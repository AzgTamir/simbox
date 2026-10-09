import { type ComponentType } from 'react';
import { AdminPage } from '../features/admin/AdminPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { FloatingPage } from '../features/floating/FloatingPage';
import { HardwareModelsPage } from '../features/hardware-models/HardwareModelsPage';
import { PermissionsPage } from '../features/permissions/PermissionsPage';
import { SearchPage } from '../features/search/SearchPage';
import { SitesPage } from '../features/sites/SitesPage';

/** What each menu entry in pages.ts draws. Add a page: one entry there, one here. */
export const PAGE_COMPONENTS: Record<string, ComponentType> = {
  dashboard: DashboardPage,
  sites: SitesPage,
  floating: FloatingPage,
  search: SearchPage,
  'hardware-models': HardwareModelsPage,
  permissions: PermissionsPage,
  admin: AdminPage,
};
