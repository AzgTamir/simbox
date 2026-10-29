import { type RackSpaceDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

/** Lab setup only: the one place a browser sees which project owns rack space. */
export const useRackSpace = () =>
  useQuery({ queryKey: keys.rackSpace, queryFn: () => http.get<RackSpaceDto[]>('/rack-space') });
