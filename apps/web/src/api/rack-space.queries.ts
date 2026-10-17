import { type CreateRackSpaceRequest, type RackSpaceDto } from '@simbox/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { invalidateLab } from './invalidate';
import { keys } from './keys';

/** Lab setup only: the one place a browser sees which project owns rack space. */
export const useRackSpace = () =>
  useQuery({ queryKey: keys.rackSpace, queryFn: () => http.get<RackSpaceDto[]>('/rack-space') });

export function useSaveRackSpace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string | null; body: CreateRackSpaceRequest }) =>
      id ? http.patch<RackSpaceDto>(`/rack-space/${id}`, body) : http.post<RackSpaceDto>('/rack-space', body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.rackSpace });
      void invalidateLab(qc);
    },
  });
}

export function useDeleteRackSpace() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => http.delete(`/rack-space/${id}`),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: keys.rackSpace });
      void invalidateLab(qc);
    },
  });
}
