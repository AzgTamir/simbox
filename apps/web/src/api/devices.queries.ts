import { type FloatingDeviceDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';
import { pollWhileVisible } from './refetchPolicy';

export const useFloating = () =>
  useQuery({
    queryKey: keys.floating,
    queryFn: () => http.get<FloatingDeviceDto[]>('/devices/floating'),
    ...pollWhileVisible,
  });
