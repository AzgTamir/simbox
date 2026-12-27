import { type RoomDto, type RoomViewDto } from '@simbox/contracts';
import { useQuery } from '@tanstack/react-query';
import { http } from './http';
import { keys } from './keys';
import { pollWhileVisible } from './refetchPolicy';

export const useSiteRooms = (siteId: string | undefined) =>
  useQuery({
    queryKey: keys.siteRooms(siteId ?? ''),
    queryFn: () => http.get<RoomDto[]>(`/sites/${siteId}/rooms`),
    enabled: !!siteId,
  });

export const useAllRooms = () => useQuery({ queryKey: keys.allRooms, queryFn: () => http.get<RoomDto[]>('/rooms') });

export const useRoomView = (roomId: string | undefined) =>
  useQuery({
    queryKey: keys.roomView(roomId ?? ''),
    queryFn: () => http.get<RoomViewDto>(`/rooms/${roomId}/view`),
    enabled: !!roomId,
    ...pollWhileVisible,
  });
