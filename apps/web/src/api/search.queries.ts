import { type SearchFilters, type SearchResultDto } from '@simbox/contracts';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

/** The previous results stay on screen while the next ones load, so typing doesn't flicker. */
export const useSearch = (filters: SearchFilters) =>
  useQuery({
    queryKey: keys.search(filters),
    queryFn: () => http.get<SearchResultDto>('/search', { ...filters }),
    placeholderData: keepPreviousData,
  });
