import { type FloatingDeviceDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';
import { visibleTabPollingOptions } from './visibleTabPolling';

/** Devices with no rack and no office switch. The menu shows how many. Reloads every 30 s. */
export const useFloating = () =>
  useQuery({
    queryKey: keys.floating,
    queryFn: () => http.get<FloatingDeviceDto[]>('/devices/floating'),
    ...visibleTabPollingOptions,
  });
