import { type UsbPortDto, type UsbSwitchDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';
import { visibleTabPollingOptions } from './visibleTabPolling';

/** Every USB switch. Reloads every 30 s while the tab is visible. */
export const useUsbSwitches = () =>
  useQuery({
    queryKey: keys.usbSwitches,
    queryFn: () => http.get<UsbSwitchDto[]>('/usb-switches'),
    ...visibleTabPollingOptions,
  });

/** One USB switch's ports, loaded when its card is opened. Reloads every 30 s: USB devices come and go. */
export const useUsbPorts = (usbSwitchId: string, enabled: boolean) =>
  useQuery({
    queryKey: keys.usbPorts(usbSwitchId),
    queryFn: () => http.get<UsbPortDto[]>(`/usb-switches/${encodeURIComponent(usbSwitchId)}/ports`),
    enabled,
    ...visibleTabPollingOptions,
  });
