import { type OfficeSwitchCardDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';
import { visibleTabPollingOptions } from './visibleTabPolling';

/** Every office switch with what is plugged into it. Reloads every 30 s: cables change outside the UI too. */
export const useOfficeSwitches = () =>
  useQuery({
    queryKey: keys.officeSwitches,
    queryFn: () => http.get<OfficeSwitchCardDto[]>('/office-switches'),
    ...visibleTabPollingOptions,
  });
