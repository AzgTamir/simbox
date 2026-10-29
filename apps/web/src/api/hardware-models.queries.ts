import { type HardwareModelDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

export const useHardwareModels = () =>
  useQuery({ queryKey: keys.hardwareModels, queryFn: () => http.get<HardwareModelDto[]>('/hardware-models') });
