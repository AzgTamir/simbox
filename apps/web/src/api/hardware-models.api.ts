import { type CreateHardwareModelRequest, type HardwareModelDto } from '@simbox/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';

export const useHardwareModels = () =>
  useQuery({ queryKey: keys.hardwareModels, queryFn: () => http.get<HardwareModelDto[]>('/hardware-models') });

export function useCreateHardwareModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateHardwareModelRequest) => http.post<HardwareModelDto>('/hardware-models', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.hardwareModels }),
  });
}

export function useDeleteHardwareModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => http.delete(`/hardware-models/${id}`),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.hardwareModels }),
  });
}
