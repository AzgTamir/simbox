import { DevicesWidget } from './devices.widget';
import { FreeOutletsWidget } from './free-outlets.widget';
import { FreePortsWidget } from './free-ports.widget';
import { NetworksWidget } from './networks.widget';
import { RackSpaceWidget } from './rack-space.widget';
import { RecentlyClaimedWidget } from './recently-claimed.widget';
import { UnconnectedWidget } from './unconnected.widget';

/** In the order they show on the dashboard. */
export const WIDGET_CLASSES = [
  DevicesWidget,
  RackSpaceWidget,
  FreePortsWidget,
  FreeOutletsWidget,
  UnconnectedWidget,
  NetworksWidget,
  RecentlyClaimedWidget,
];
