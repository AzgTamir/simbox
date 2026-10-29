import { type ReferenceDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

/** Sites, projects, centers, networks and tags in one call. */
export const useReferenceQuery = () =>
  useQuery({ queryKey: keys.reference, queryFn: () => http.get<ReferenceDto>('/reference'), staleTime: 60_000 });
