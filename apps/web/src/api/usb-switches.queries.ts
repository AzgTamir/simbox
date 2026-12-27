import { type UsbPortDto, type UsbSwitchDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';
import { pollWhileVisible } from './refetchPolicy';

export const useUsbSwitches = () =>
  useQuery({
    queryKey: keys.usbSwitches,
    queryFn: () => http.get<UsbSwitchDto[]>('/usb-switches'),
    ...pollWhileVisible,
  });

export const useUsbPorts = (usbSwitchId: string) =>
  useQuery({
    queryKey: keys.usbPorts(usbSwitchId),
    queryFn: () => http.get<UsbPortDto[]>(`/usb-switches/${encodeURIComponent(usbSwitchId)}/ports`),
    ...pollWhileVisible,
  });
