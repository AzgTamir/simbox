import { type ComponentType } from 'react';
import { lazyPageReloadingOnFailure as page } from './lazyPageReloadingOnFailure';
import { type PageKey } from './pages';

/** Each page is its own chunk, downloaded when first opened. Keyed by `PageKey`, so a missing page won't compile. */
export const PAGE_COMPONENTS: Record<PageKey, ComponentType> = {
  dashboard: page(() => import('../features/dashboard/DashboardPage'), 'DashboardPage'),
  sites: page(() => import('../features/sites/SitesPage'), 'SitesPage'),
  floating: page(() => import('../features/floating/FloatingPage'), 'FloatingPage'),
  'office-switches': page(() => import('../features/office/OfficeSwitchesPage'), 'OfficeSwitchesPage'),
  'usb-switches': page(() => import('../features/usb/UsbSwitchesPage'), 'UsbSwitchesPage'),
  search: page(() => import('../features/search/SearchPage'), 'SearchPage'),
  'hardware-models': page(() => import('../features/hardware-models/HardwareModelsPage'), 'HardwareModelsPage'),
};
