import { type ReferenceDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

export const useReferenceQuery = () =>
  useQuery({ queryKey: keys.reference, queryFn: () => http.get<ReferenceDto>('/reference'), staleTime: 60_000 });
