import {
  type CreateRoomRequest,
  type ReferenceDto,
  type RoomDto,
  type RoomViewDto,
  type Site,
} from '@simbox/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import { invalidateLab } from './invalidate';
import { keys } from './keys';
import { visibleTabPollingOptions } from './visibleTabPolling';

export const useSiteRooms = (siteId: string | undefined) =>
  useQuery({
    queryKey: keys.siteRooms(siteId ?? ''),
    queryFn: () => http.get<RoomDto[]>(`/sites/${siteId}/rooms`),
    enabled: !!siteId,
  });

export const useAllRooms = () => useQuery({ queryKey: keys.allRooms, queryFn: () => http.get<RoomDto[]>('/rooms') });

/** Racks with what's in them, plus office switches with what's plugged in: one call per room. Reloads every 30 s. */
export const useRoomView = (roomId: string | undefined) =>
  useQuery({
    queryKey: keys.roomView(roomId ?? ''),
    queryFn: () => http.get<RoomViewDto>(`/rooms/${roomId}/view`),
    enabled: !!roomId,
    ...visibleTabPollingOptions,
  });

export function useCreateSite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => http.post<Site>('/sites', { name }),
    onSuccess: (site) => {
      qc.setQueryData<ReferenceDto>(keys.reference, (ref) => (ref ? { ...ref, sites: [...ref.sites, site] } : ref));
      void qc.invalidateQueries({ queryKey: keys.reference });
    },
  });
}

export function useCreateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateRoomRequest) => http.post<RoomDto>('/rooms', body),
    onSuccess: () => invalidateLab(qc),
  });
}

export function useDeleteRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => http.delete(`/rooms/${id}`),
    onSettled: () => invalidateLab(qc),
  });
}
