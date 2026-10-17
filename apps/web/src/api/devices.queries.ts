import {
  type BulkEditRequest,
  type BulkResult,
  type ConnectOptionsDto,
  type CreateDeviceRequest,
  type FloatingDeviceDto,
  type ItemDetailDto,
} from '@simbox/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { invalidateLab } from './invalidate';
import { keys } from './keys';
import { visibleTabPollingOptions } from './visibleTabPolling';

/** Devices with no rack and no office switch. The menu shows how many. Reloads every 30 s. */
export const useFloating = () =>
  useQuery({
    queryKey: keys.floating,
    queryFn: () => http.get<FloatingDeviceDto[]>('/devices/floating'),
    ...visibleTabPollingOptions,
  });

export function useCreateDevice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateDeviceRequest) => http.post<ItemDetailDto>('/devices', body),
    onSuccess: () => invalidateLab(qc),
  });
}

export function useBulkEdit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: BulkEditRequest) => http.patch<BulkResult>('/devices/bulk', body),
    onSettled: () => invalidateLab(qc),
  });
}

export const useConnectOptions = (deviceId: string, port: number) =>
  useQuery({
    queryKey: keys.connectOptions(deviceId, port),
    queryFn: () => http.get<ConnectOptionsDto>(`/devices/${deviceId}/connect-options`, { port }),
  });
