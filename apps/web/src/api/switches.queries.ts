import { type OfficeSwitchCardDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';
import { pollWhileVisible } from './refetchPolicy';

export const useOfficeSwitches = () =>
  useQuery({
    queryKey: keys.officeSwitches,
    queryFn: () => http.get<OfficeSwitchCardDto[]>('/office-switches'),
    ...pollWhileVisible,
  });
