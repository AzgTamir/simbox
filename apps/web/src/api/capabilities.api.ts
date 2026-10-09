import { type CapabilitiesDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

/** What you may create and manage. The UI shows only these buttons; the API checks again. */
export const useCapabilitiesQuery = () =>
  useQuery({
    queryKey: keys.capabilities,
    queryFn: () => http.get<CapabilitiesDto>('/capabilities'),
    staleTime: 60_000,
  });
