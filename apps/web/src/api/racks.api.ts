import { type CreateRackRequest, type RackDto } from '@simbox/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { invalidateLab } from './invalidate';
import { keys } from './keys';

export const useRacks = () => useQuery({ queryKey: keys.racks, queryFn: () => http.get<RackDto[]>('/racks') });

export function useCreateRack() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateRackRequest) => http.post<RackDto>('/racks', body),
    onSuccess: () => invalidateLab(qc),
  });
}

export function useDeleteRack() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => http.delete(`/racks/${id}`),
    onSettled: () => {
      void invalidateLab(qc);
      void qc.invalidateQueries({ queryKey: keys.rackSpace });
    },
  });
}
