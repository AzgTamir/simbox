import { type ReferenceDto, type Tag } from '@simbox/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

/** Sites, projects, centers, networks and tags in one call. */
export const useReferenceQuery = () =>
  useQuery({ queryKey: keys.reference, queryFn: () => http.get<ReferenceDto>('/reference'), staleTime: 60_000 });

export const createTag = (name: string) => http.post<Tag>('/tags', { name });

/** New tags join the lookup list right away, so the drawer can name them. */
export function useCreateTag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createTag,
    onSuccess: (tag) => {
      qc.setQueryData<ReferenceDto>(keys.reference, (ref) => (ref ? { ...ref, tags: [...ref.tags, tag] } : ref));
      void qc.invalidateQueries({ queryKey: keys.reference });
    },
  });
}
